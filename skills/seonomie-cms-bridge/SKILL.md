---
name: seonomie-cms-bridge
description: >-
  Cài, kích hoạt, nghiệm thu và dùng SeoNomie CMS HTTP bridge (PHP) trên hosting
  của một website: inventory, lưu nháp, upload ảnh, checkpoint qua HTTPS với
  Bearer token; không có quyền publish/xóa. Dùng khi nối website mới vào
  SeoNomie, khi đọc inventory/lưu nháp qua API, hoặc khi xử lý lỗi ghi CMS.
user-invocable: true
argument-hint: "<capabilities|inventory|get|save-draft|upload|checkpoint|checkpoint-save>"
license: MIT
metadata:
  version: "0.2.0"
  category: integration
---

# CMS HTTP bridge

Hợp đồng và cách cài: `docs/connectors/CMS-HTTP.md`. Cloud và điện thoại: `docs/CLOUD-WORKFLOW.md`. Bridge chỉ hợp với CMS có interface `CMSStore` tương thích; CMS khác cần adapter riêng.

## Quyền và an toàn

- Bridge chỉ có: đọc inventory, lưu **nháp**, upload ảnh, checkpoint. Không publish, không xóa, không sửa bài đã đăng, không đọc tài khoản.
- Kích hoạt token là cấp quyền ghi mới: cần chủ website đồng ý cho đúng website đó.
- Token giữ trong file credential private (quyền 0600) hoặc secret của môi trường. Không in token, không đưa vào URL, tham số lệnh, chat, Git hay webroot. Hosting chỉ lưu SHA-256 của token.

## Cài và kích hoạt (một lần cho mỗi website)

1. Sao lưu database CMS, file cấu hình và đúng các file sẽ đụng tới. Ghi hash trước khi sửa.
2. Chép `extensions/cms-http/php/seonomie.php` và `bridge-lib.php` vào `cms/` cạnh `api.php`. Kiểm cú pháp bằng **đúng phiên bản PHP của hosting** (`php -l`).
3. Thêm khối cấu hình ở cuối `cms/.htaccess`, giữ nguyên các dòng cũ:

```apache
# BEGIN SeoNomie bridge
SetEnv SEONOMIE_BRIDGE_ENABLED 1
SetEnv SEONOMIE_BRIDGE_SITE_URL https://example.com
SetEnv SEONOMIE_BRIDGE_TOKEN_SHA256 <sha256 của token>
SetEnvIf Authorization "(.+)" HTTP_AUTHORIZATION=$1
# END SeoNomie bridge
```

4. Kiểm mã HTTP các trang chính trước/sau khi sửa; lệch thì trả lại file cũ.

## Nghiệm thu

1. Không token và sai token → 401 `AUTH_REQUIRED`, siteUrl đúng (chứng minh hosting nhận `SetEnv`).
2. Đúng token → `capabilities`: protocol 1, `publish: false`.
3. `inventory` cho posts/pages/categories/tags/media; `get` một bài đã đăng. Không tạo lại bài đã có.
4. Một nháp đặt tên rõ: tạo; gửi lại cùng operationId → kết quả trùng, không sinh bản thứ hai; cùng operationId khác payload → `OPERATION_CONFLICT`; version cũ → `VERSION_CONFLICT`.
5. Upload một ảnh được phép dùng; đọc lại tên/alt/caption/URL và so hash file tải về.
6. Checkpoint: lưu version 0 → 1, gửi lại, version cũ bị chặn.
7. So bài công khai trước/sau phép thử. Nháp/ảnh thử giữ lại cho chủ website quyết định vì bridge không xóa được.

## Dùng hằng ngày

Trong bản clone repo (`npm ci --ignore-scripts && npm run build`):

```bash
npm run cms:cloud -- <config.json> <lệnh> [input.json]
```

`config.json` có `endpoint`, `expectedSiteUrl`, `tokenEnv` (tên biến môi trường chứa token), `mediaRoot`. Mẫu: `config/examples/cms-cloud.json`. Đưa token vào biến môi trường bằng wrapper đọc file private, không gõ token vào dòng lệnh.

## Xử lý lỗi

- `CMS_WRITE_AMBIGUOUS` hoặc timeout: gọi `operation` với cùng operationId **trước** khi thử lại. Có receipt thì dùng nó; không có thì gửi lại đúng payload và ID. Đổi payload phải dùng ID mới.
- `CMS_FAILURE` (500) khi ghi: kiểm phiên bản PHP. Trước PHP 8.4, `PDO::inTransaction()` không thấy transaction mở bằng `exec('BEGIN')`; bản bridge hiện tại đã dùng `beginTransaction()`.
- `VERSION_CONFLICT`: đọc lại record rồi mới sửa; không ghi đè.
- Tắt khẩn cấp: đổi `SEONOMIE_BRIDGE_ENABLED` thành 0. Không xóa bảng `seonomie_*`, nháp hay ảnh khi chưa đối chiếu.
