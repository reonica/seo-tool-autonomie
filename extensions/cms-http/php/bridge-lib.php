<?php
declare(strict_types=1);

/** Independent adapter for the CMSStore interface. No CMS source or credentials are bundled. */
final class SeoNomieBridgeError extends RuntimeException {
    public function __construct(public readonly string $reason, public readonly int $httpStatus = 422) { parent::__construct($reason); }
}
function sn_require(bool $condition, string $code = 'INVALID_INPUT', int $status = 422): void {
    if (!$condition) { throw new SeoNomieBridgeError($code, $status); }
}
function sn_canonical(mixed $value): string {
    if (is_array($value)) {
        if (array_is_list($value)) { return '[' . implode(',', array_map('sn_canonical', $value)) . ']'; }
        ksort($value, SORT_STRING); $items = [];
        foreach ($value as $key => $item) { $items[] = json_encode((string)$key, JSON_THROW_ON_ERROR) . ':' . sn_canonical($item); }
        return '{' . implode(',', $items) . '}';
    }
    return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
}
/** Receipt and CMS mutation share one SQLite transaction; replay never blindly creates another record. */
function sn_operation(object $store, string $operationId, array $payload, callable $work): array {
    sn_require((bool)preg_match('/^[A-Za-z0-9_-]{8,120}$/D', $operationId));
    $db = $store->db;
    $db->exec('CREATE TABLE IF NOT EXISTS seonomie_operations (id TEXT PRIMARY KEY,input_hash TEXT NOT NULL,result_json TEXT NOT NULL,created_at TEXT NOT NULL)');
    $digest = hash('sha256', sn_canonical($payload));
    // PDO tracks only its own transactions on PHP < 8.4; CMSStore::save() checks inTransaction(), so use beginTransaction().
    // The no-op UPDATE takes SQLite's write lock at once, matching BEGIN IMMEDIATE.
    $db->beginTransaction(); $db->exec('UPDATE seonomie_operations SET id=id WHERE 0');
    try {
        $find = $db->prepare('SELECT input_hash,result_json FROM seonomie_operations WHERE id=?'); $find->execute([$operationId]); $old = $find->fetch(PDO::FETCH_ASSOC);
        if ($old) {
            sn_require(hash_equals($old['input_hash'], $digest), 'OPERATION_CONFLICT', 409);
            $result = json_decode($old['result_json'], true, 64, JSON_THROW_ON_ERROR); $db->commit(); return $result;
        }
        $result = $work();
        $db->prepare('INSERT INTO seonomie_operations VALUES(?,?,?,?)')->execute([$operationId, $digest, json_encode($result, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR), gmdate('c')]);
        $db->commit(); return $result;
    } catch (Throwable $error) { if ($db->inTransaction()) { $db->rollBack(); } throw $error; }
}
function sn_words(string $text): int { return count(preg_split('/\s+/u', trim($text), -1, PREG_SPLIT_NO_EMPTY) ?: []); }
function sn_dispatch(object $store, string $action, array $input): array {
    $readCollections = ['posts','pages','categories','tags','media'];
    if ($action === 'capabilities') { return ['capabilities' => ['inventory'=>true,'draftSave'=>true,'mediaUpload'=>true,'operationLookup'=>true,'checkpoints'=>true,'publish'=>false,'maxTags'=>5]]; }
    if ($action === 'checkpoint-get' || $action === 'checkpoint-put') {
        $job = $input['jobId'] ?? ''; $name = $input['name'] ?? '';
        sn_require(is_string($job) && (bool)preg_match('/^[A-Za-z0-9_-]{8,120}$/D', $job) && is_string($name) && (bool)preg_match('/^[a-z][a-z0-9-]{0,63}$/D', $name));
        $store->db->exec('CREATE TABLE IF NOT EXISTS seonomie_checkpoints (job_id TEXT NOT NULL,name TEXT NOT NULL,version INTEGER NOT NULL,artifact_json TEXT NOT NULL,sha256 TEXT NOT NULL,updated_at TEXT NOT NULL,PRIMARY KEY(job_id,name))');
        $find = static function () use ($store,$job,$name): ?array {
            $stmt=$store->db->prepare('SELECT version,artifact_json,sha256,updated_at FROM seonomie_checkpoints WHERE job_id=? AND name=?');$stmt->execute([$job,$name]);$row=$stmt->fetch(PDO::FETCH_ASSOC);
            return $row ? ['jobId'=>$job,'name'=>$name,'version'=>(int)$row['version'],'artifact'=>json_decode($row['artifact_json'],true,64,JSON_THROW_ON_ERROR),'sha256'=>$row['sha256'],'updatedAt'=>$row['updated_at']] : null;
        };
        if ($action === 'checkpoint-get') { return ['checkpoint'=>$find()]; }
        $artifact=$input['artifact']??null;$version=$input['expectedVersion']??null;
        sn_require(is_array($artifact) && !array_is_list($artifact) && is_int($version) && $version>=0);
        $encoded=sn_canonical($artifact);sn_require(strlen($encoded)<=2000000, 'INVALID_INPUT', 413);
        return sn_operation($store,(string)($input['operationId']??''),$input,function()use($store,$job,$name,$version,$encoded,$find):array{
            $old=$find();sn_require(($old['version']??0)===$version,'VERSION_CONFLICT',409);
            $store->db->prepare('INSERT INTO seonomie_checkpoints VALUES(?,?,?,?,?,?) ON CONFLICT(job_id,name) DO UPDATE SET version=excluded.version,artifact_json=excluded.artifact_json,sha256=excluded.sha256,updated_at=excluded.updated_at')->execute([$job,$name,$version+1,$encoded,hash('sha256',$encoded),gmdate('c')]);
            return ['checkpoint'=>$find()];
        });
    }
    if ($action === 'operation') {
        $id = (string)($input['operationId'] ?? ''); sn_require((bool)preg_match('/^[A-Za-z0-9_-]{8,120}$/D', $id));
        // A fresh bridge may have no operations table yet.
        $exists = $store->db->query("SELECT name FROM sqlite_master WHERE type='table' AND name='seonomie_operations'")->fetchColumn();
        if (!$exists) { return ['receipt'=>null]; }
        $stmt = $store->db->prepare('SELECT result_json FROM seonomie_operations WHERE id=?'); $stmt->execute([$id]); $json = $stmt->fetchColumn();
        return ['receipt'=>$json === false ? null : json_decode($json, true, 64, JSON_THROW_ON_ERROR)];
    }
    $collection = (string)($input['collection'] ?? '');
    if ($action === 'inventory' || $action === 'get') {
        sn_require(in_array($collection, $readCollections, true));
        if ($action === 'inventory') { $items = $store->all($collection); sn_require(count($items) <= 5000, 'INVENTORY_TOO_LARGE'); return ['collection'=>$collection,'items'=>$items,'coverage'=>'All CMS records in this collection; static files or other systems are not included']; }
        $id = (string)($input['id'] ?? ''); sn_require((bool)preg_match('/^[A-Za-z0-9_-]{1,96}$/D', $id));
        $record = $store->get($collection, $id); sn_require($record !== null, 'NOT_FOUND', 404); return ['collection'=>$collection,'record'=>$record];
    }
    if ($action === 'draft-save') {
        sn_require(in_array($collection, ['posts','pages'], true));
        $record = $input['record'] ?? null; sn_require(is_array($record) && !array_is_list($record));
        sn_require(($record['status'] ?? '') === 'draft', 'DRAFT_ONLY');
        sn_require(is_array($record['tags'] ?? null) && array_is_list($record['tags']) && count($record['tags']) <= 5, 'TAG_LIMIT');
        return sn_operation($store, (string)($input['operationId'] ?? ''), $input, function () use ($store,$collection,$record): array {
            $id = $record['id'] ?? null;
            if ($id !== null) { sn_require(is_string($id) && (bool)preg_match('/^[A-Za-z0-9_-]{1,96}$/D', $id));
                $old = $store->get($collection, $id); sn_require($old !== null, 'NOT_FOUND', 404);
                // First bridge version deliberately cannot mutate published/trash records.
                sn_require(($old['status'] ?? '') === 'draft', 'DRAFT_ONLY');
                sn_require(isset($record['version']) && $record['version'] === $old['version'], 'VERSION_CONFLICT', 409);
            }
            $allowedTags = [];
            foreach ($store->all('tags') as $tag) { $allowedTags[] = $tag['name']; $allowedTags[] = $tag['id']; }
            sn_require(count(array_unique($record['tags'], SORT_REGULAR)) === count($record['tags']), 'TAG_LIMIT');
            foreach ($record['tags'] as $tag) { sn_require(is_string($tag) && in_array($tag, $allowedTags, true), 'UNKNOWN_TAG'); }
            $saved = $store->save($collection, $record);
            return ['collection'=>$collection,'record'=>$saved,'published'=>false];
        });
    }
    if ($action === 'media-upload') {
        $name = $input['filename'] ?? ''; $alt = $input['alt'] ?? ''; $caption = $input['caption'] ?? '';
        sn_require(is_string($name) && strlen($name) <= 240 && (bool)preg_match('/^[a-z0-9]+(?:-[a-z0-9]+){0,7}\.(?:webp|jpg|jpeg|png)$/D', $name), 'MEDIA_INVALID');
        sn_require(is_string($alt) && trim($alt) !== '' && sn_words($alt) <= 8 && is_string($caption) && sn_words($caption) <= 8, 'MEDIA_INVALID');
        $encoded = $input['bytesBase64'] ?? null; sn_require(is_string($encoded) && strlen($encoded) <= 10666668, 'MEDIA_INVALID');
        $bytes = base64_decode($encoded, true); sn_require(is_string($bytes) && strlen($bytes) > 0 && strlen($bytes) <= 8000000, 'MEDIA_INVALID');
        $mime = (new finfo(FILEINFO_MIME_TYPE))->buffer($bytes); $suffix = pathinfo($name, PATHINFO_EXTENSION);
        $types = ['webp'=>'image/webp','png'=>'image/png','jpg'=>'image/jpeg','jpeg'=>'image/jpeg'];
        $dimensions = @getimagesizefromstring($bytes);
        sn_require($mime === $types[$suffix] && is_array($dimensions) && $dimensions[0] > 0 && $dimensions[1] > 0 && $dimensions[0] * $dimensions[1] <= 50000000, 'MEDIA_INVALID');
        return sn_operation($store, (string)($input['operationId'] ?? ''), $input, function () use ($store,$name,$alt,$caption,$bytes,$dimensions): array {
            $digest = hash('sha256', $bytes); $relative = '/assets/images/seonomie/' . $digest . '/' . $name;
            // Keep the contextual filename; hash directory deduplicates without adding filename words.
            $dir = $store->siteRoot . '/assets/images/seonomie/' . $digest;
            foreach ([$store->siteRoot . '/assets', $store->siteRoot . '/assets/images', $store->siteRoot . '/assets/images/seonomie', $dir] as $part) {
                sn_require(!is_link($part), 'MEDIA_INVALID'); if (!is_dir($part)) { sn_require(@mkdir($part, 0755), 'MEDIA_STORAGE'); }
            }
            $file = $store->siteRoot . $relative; sn_require(!is_link($file), 'MEDIA_INVALID');
            if (is_file($file)) { sn_require(hash_equals($digest, hash_file('sha256', $file)), 'MEDIA_STORAGE'); }
            else { $temporary = $dir . '/.' . bin2hex(random_bytes(12)) . '.tmp';
                try { sn_require(file_put_contents($temporary, $bytes, LOCK_EX) === strlen($bytes), 'MEDIA_STORAGE'); sn_require(chmod($temporary, 0644) && rename($temporary, $file), 'MEDIA_STORAGE'); }
                finally { if (is_file($temporary)) { unlink($temporary); } }
            }
            foreach ($store->all('media') as $existing) { if (($existing['url'] ?? '') === $relative && ($existing['alt'] ?? '') === $alt && ($existing['caption'] ?? '') === $caption) { return ['media'=>$existing,'sha256'=>$digest,'reused'=>true]; } }
            $saved = $store->save('media', ['name'=>$name,'url'=>$relative,'alt'=>$alt,'caption'=>$caption,'source'=>'SeoNomie import; full provenance kept in private workspace','width'=>$dimensions[0],'height'=>$dimensions[1],'size'=>strlen($bytes)]);
            return ['media'=>$saved,'sha256'=>$digest,'reused'=>false];
        });
    }
    throw new SeoNomieBridgeError('INVALID_INPUT', 404);
}
