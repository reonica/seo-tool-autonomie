<?php
declare(strict_types=1);
// Install beside the site's cms/api.php and copy bridge-lib.php beside this file.
ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store, private');
header('X-Content-Type-Options: nosniff'); header('X-Robots-Tag: noindex, nofollow');
$siteUrl = rtrim((string)getenv('SEONOMIE_BRIDGE_SITE_URL'), '/');
function sn_reply(array $result, int $status = 200): never { global $siteUrl; http_response_code($status); echo json_encode(['protocol'=>1,'siteUrl'=>$siteUrl,...$result], JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR); exit; }
require __DIR__ . '/bridge-lib.php';
try {
    sn_require(getenv('SEONOMIE_BRIDGE_ENABLED') === '1', 'BRIDGE_DISABLED', 503);
    sn_require((bool)preg_match('~^https://[^/]+$~D', $siteUrl), 'BRIDGE_DISABLED', 503);
    $local = getenv('SEONOMIE_BRIDGE_ALLOW_LOCAL_TEST') === '1' && in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1','::1'], true);
    sn_require($local || (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? '') === '443', 'HTTPS_REQUIRED', 403);
    $hash = (string)getenv('SEONOMIE_BRIDGE_TOKEN_SHA256'); $header = (string)($_SERVER['HTTP_AUTHORIZATION'] ?? '');
    sn_require((bool)preg_match('/^[a-f0-9]{64}$/D', $hash), 'BRIDGE_DISABLED', 503);
    sn_require((bool)preg_match('/^Bearer ([A-Za-z0-9_-]{32,256})$/D', $header, $match) && hash_equals($hash, hash('sha256', $match[1])), 'AUTH_REQUIRED', 401);
    $action = (string)($_GET['action'] ?? '');
    $read = in_array($action, ['capabilities','inventory','get','operation','checkpoint-get'], true);
    sn_require($read || in_array($action, ['draft-save','media-upload','checkpoint-put'], true), 'INVALID_INPUT', 404);
    sn_require(($_SERVER['REQUEST_METHOD'] ?? '') === ($read ? 'GET' : 'POST'), 'METHOD', 405);
    if ($read) { $input = $_GET; unset($input['action']); }
    else {
        sn_require(str_starts_with(strtolower((string)($_SERVER['CONTENT_TYPE'] ?? '')), 'application/json'), 'INVALID_INPUT', 415);
        $stream = fopen('php://input', 'rb'); $raw = stream_get_contents($stream, 12000001); fclose($stream);
        sn_require(is_string($raw) && strlen($raw) <= 12000000, 'INVALID_INPUT', 413);
        $input = json_decode($raw, true, 64, JSON_THROW_ON_ERROR); sn_require(is_array($input) && !array_is_list($input));
    }
    define('CMS_INTERNAL', true); require __DIR__ . '/lib/Store.php';
    $store = new CMSStore(); $store->limit('seonomie:' . substr($hash,0,16), 120, 60);
    sn_reply(['ok'=>true,...sn_dispatch($store, $action, $input)]);
} catch (SeoNomieBridgeError $error) { sn_reply(['ok'=>false,'code'=>$error->reason], $error->httpStatus); }
catch (Throwable $error) { sn_reply(['ok'=>false,'code'=>'CMS_FAILURE'], 500); }
