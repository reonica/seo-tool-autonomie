<?php
declare(strict_types=1);
require dirname(__DIR__, 2) . '/extensions/cms-http/php/bridge-lib.php';
final class BridgeFixtureStore {
    public PDO $db;
    public function __construct(public string $siteRoot) {
        $this->db = new PDO('sqlite::memory:', null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
        $this->db->exec('CREATE TABLE docs(collection TEXT,id TEXT,data TEXT,PRIMARY KEY(collection,id))');
    }
    public function all(string $collection): array { $stmt=$this->db->prepare('SELECT data FROM docs WHERE collection=?');$stmt->execute([$collection]);return array_map(fn($row)=>json_decode($row['data'],true),$stmt->fetchAll(PDO::FETCH_ASSOC)); }
    public function get(string $collection,string $id): ?array { $stmt=$this->db->prepare('SELECT data FROM docs WHERE collection=? AND id=?');$stmt->execute([$collection,$id]);$value=$stmt->fetchColumn();return $value===false?null:json_decode($value,true); }
    public function save(string $collection,array $record): array {
        $record['id']??=bin2hex(random_bytes(12));$record['version']=($record['version']??0)+1;
        $this->db->prepare('INSERT INTO docs VALUES(?,?,?) ON CONFLICT(collection,id) DO UPDATE SET data=excluded.data')->execute([$collection,$record['id'],json_encode($record)]);return $record;
    }
}
function check(bool $condition): void { if(!$condition)throw new RuntimeException('Contract check failed'); }
function rejects(callable $work,string $code): void { try{$work();}catch(SeoNomieBridgeError $e){check($e->reason===$code);return;}throw new RuntimeException('Expected rejection'); }
$root=sys_get_temp_dir().'/bridge-contract-'.bin2hex(random_bytes(8));mkdir($root,0700);
try {
 $store=new BridgeFixtureStore($root);$store->save('tags',['id'=>'topic','name'=>'Chủ đề mẫu']);
 check(sn_dispatch($store,'capabilities',[])['capabilities']['publish']===false);
 $input=['operationId'=>'draft-operation-1','collection'=>'posts','record'=>['title'=>'Bài mẫu','slug'=>'bai-mau','status'=>'draft','tags'=>['Chủ đề mẫu']]];
 $first=sn_dispatch($store,'draft-save',$input);$second=sn_dispatch($store,'draft-save',$input);check($first===$second&&count($store->all('posts'))===1);
 check(sn_dispatch($store,'operation',['operationId'=>'draft-operation-1'])['receipt']===$first);
 $changed=$input;$changed['record']['title']='Changed';rejects(fn()=>sn_dispatch($store,'draft-save',$changed),'OPERATION_CONFLICT');
 $changed['operationId']='draft-operation-2';$changed['record']=$first['record'];$changed['record']['version']=99;rejects(fn()=>sn_dispatch($store,'draft-save',$changed),'VERSION_CONFLICT');
 $changed['record']['version']=1;$changed['record']['status']='published';rejects(fn()=>sn_dispatch($store,'draft-save',$changed),'DRAFT_ONLY');
 $published=$store->save('posts',['title'=>'Existing','status'=>'published','tags'=>[]]);$changed['record']=$published;$changed['record']['status']='draft';rejects(fn()=>sn_dispatch($store,'draft-save',$changed),'DRAFT_ONLY');
 $changed['record']=$input['record'];$changed['record']['tags']=array_fill(0,6,'Chủ đề mẫu');rejects(fn()=>sn_dispatch($store,'draft-save',$changed),'TAG_LIMIT');
 $changed['record']['tags']=['Unknown'];rejects(fn()=>sn_dispatch($store,'draft-save',$changed),'UNKNOWN_TAG');
 rejects(fn()=>sn_dispatch($store,'publish',[]),'INVALID_INPUT');
 try { sn_operation($store,'rollback-operation',[],function()use($store){$store->save('pages',['title'=>'Rollback']);throw new RuntimeException('Simulated crash');}); } catch(RuntimeException $e) {}
 check(count($store->all('pages'))===0);check(sn_dispatch($store,'operation',['operationId'=>'rollback-operation'])['receipt']===null);
 $checkpoint=['operationId'=>'checkpoint-operation-1','jobId'=>'sample-job-1','name'=>'strategy','expectedVersion'=>0,'artifact'=>['status'=>'WAITING_USER','summary'=>'Đề xuất cần duyệt']];
 $saved=sn_dispatch($store,'checkpoint-put',$checkpoint);check($saved['checkpoint']['version']===1);
 check(sn_dispatch($store,'checkpoint-put',$checkpoint)===$saved);
 check(sn_dispatch($store,'checkpoint-get',['jobId'=>'sample-job-1','name'=>'strategy'])===$saved);
 $checkpoint['operationId']='checkpoint-operation-2';rejects(fn()=>sn_dispatch($store,'checkpoint-put',$checkpoint),'VERSION_CONFLICT');
 $upload=['operationId'=>'upload-operation-1','filename'=>'anh-mau.png','alt'=>'Ảnh mẫu','caption'=>'Ảnh mẫu','bytesBase64'=>'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aY1EAAAAASUVORK5CYII='];
 $image=sn_dispatch($store,'media-upload',$upload);check(str_ends_with($image['media']['url'],'/anh-mau.png'));check(is_file($root.$image['media']['url']));
 check(sn_dispatch($store,'media-upload',$upload)===$image);
 $upload['operationId']='upload-operation-2';$reused=sn_dispatch($store,'media-upload',$upload);check($reused['reused']===true&&count($store->all('media'))===1);
 $upload['filename']='../secret.php';rejects(fn()=>sn_dispatch($store,'media-upload',$upload),'MEDIA_INVALID');
 echo "Bridge PHP contract PASS: replay, conflict, version, published isolation, tags, rollback, media naming/reuse\n";
} finally {
 $walk=function(string $directory)use(&$walk){foreach(scandir($directory) as $name){if($name==='.'||$name==='..')continue;$path=$directory.'/'.$name;if(is_dir($path)&&!is_link($path))$walk($path);else unlink($path);}rmdir($directory);};$walk($root);
}
