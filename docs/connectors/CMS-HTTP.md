# CMS HTTP bridge — draft, media và checkpoint

Extension độc lập ở `extensions/cms-http/`. Giao thức v1 qua HTTPS, Bearer token riêng theo site. Không dùng cookie/mật khẩu quản trị; thiếu cấu hình thì endpoint tắt. Đây là adapter cho CMSStore tương thích, không hứa dùng ngay trên mọi CMS tự build.

## Gói cài và thay đổi

Copy hai file `php/seonomie.php` và `php/bridge-lib.php` vào `cms/` cạnh `api.php`. Bridge require `cms/lib/Store.php`; không sửa Auth/Store/Publisher hiện có. Hosting cần hỗ trợ environment config và quyền ghi kho private CMS. Sau khi xác thực, bridge dùng database CMS và thêm hai bảng riêng `seonomie_operations`, `seonomie_checkpoints`; không chạy migration lên production trước khi được phép.

Ảnh mới nằm ở `assets/images/seonomie/<sha256>/<ten-anh.ext>`, trong phạm vi validator media của CMS. Tên file giữ cụm ngắn tối đa 8 từ; directory hash tránh ghi đè bản khác. Bản gốc/provenance tiếp tục ở thư viện riêng. PHP không nén/cắt/đổi định dạng; chuẩn bị file phù hợp hoặc dùng external-reference đã kiểm. Token có thể tạo draft/media/checkpoint nhưng không sửa record published/trash, không tạo taxonomy, không đọc tài khoản/credentials và không publish/delete/settings.

## Hợp đồng

| Lệnh CLI | Chức năng / đầu vào |
|---|---|
| `capabilities` | Xác nhận origin và quyền; publish=false |
| `inventory` | `collection`: posts/pages/tags/categories/media; tối đa 5.000 record, không phải inventory toàn bộ file static |
| `get` | collection và id |
| `operation` | operationId; nhận receipt hoặc null |
| `save-draft` | operationId, collection posts/pages và record status=draft; record đã có cần id/version hiện tại |
| `upload` | operationId, đường dẫn file tương đối trong mediaRoot, filename, alt, caption |
| `checkpoint` | jobId, name; nhận artifact/version/hash hoặc null |
| `checkpoint-save` | operationId, jobId, name, expectedVersion (0 khi mới), artifact object tối đa 2 MB |

Ví dụ input trung tính cho `save-draft`:

```json
{"operationId":"sample-draft-0001","collection":"posts","record":{"title":"Bài mẫu","slug":"bai-mau","status":"draft","content":"<p>Nội dung mẫu.</p>","tags":[]}}
```

Tag tối đa 5, không trùng và phải thuộc tên/ID trong inventory. Chọn theo ý nghĩa, không tự gắn đủ 5 cho mọi bài. HTML được sanitizer CMS xử lý; đọc lại record/preview thay vì coi payload đầu vào là kết quả cuối.

Checkpoint là dữ liệu private của job, không phải approval được người dùng ký. Không lưu credentials. Hash của bridge được tính server-side từ canonical JSON của PHP; không mặc định tương đương byte hash Markdown hoặc hash canonical của core. Ghi riêng cả loại và nguồn hash khi đối chiếu.

## Recovery và nghiệm thu

Cần PHP 8.1+ với PDO SQLite. Kiểm thử bridge trên đúng phiên bản PHP của hosting: trước PHP 8.4, `PDO::inTransaction()` không thấy transaction mở bằng `exec('BEGIN')`, nên bridge dùng `beginTransaction()`. Trên LiteSpeed/Apache, cấu hình bằng `SetEnv` trong `cms/.htaccess` (giữ nguyên directive cũ) và thêm `SetEnvIf Authorization "(.+)" HTTP_AUTHORIZATION=$1` để PHP nhận Bearer token; probe để chứng minh `getenv` hoạt động.

Ghi CMS và receipt chung một SQLite transaction. Retry cùng ID/payload trả lại kết quả cũ; khác payload trả conflict. Version conflict chặn ghi đè draft đã thay đổi. File media còn lại nếu transaction lỗi có thể tái dùng theo hash; không xóa original hoặc file website khác. CLI không tự retry POST, không follow redirect mang token và giới hạn input/response/time.

Trước cài: sao lưu CMS database/config và đúng file sẽ đụng tới; đối chiếu remote source với bản đã test; dry-run gói. Kích hoạt token là cấp quyền ghi mới và phải được chủ website cho phép. Sau cài: probe HTTPS đúng site, sai token bị từ chối, inventory thật, một draft thử có tên riêng, replay/reconcile, upload ảnh giữ tên, read-back và kiểm rollback. Không xóa draft thử nếu chưa có quyền; có thể giữ nháp với receipt để người dùng quyết định.

Rollback: tắt `SEONOMIE_BRIDGE_ENABLED`, gỡ đúng hai file đã cài. Không tự xóa hai bảng, media hoặc draft vì đó có thể là bản dữ liệu duy nhất. Khi cần khôi phục DB, đối chiếu các thay đổi CMS mới hơn trước khi restore toàn bộ.

Xem [hướng dẫn Cloud và điện thoại](../CLOUD-WORKFLOW.md) để cấu hình môi trường, secret và ba điểm duyệt.
