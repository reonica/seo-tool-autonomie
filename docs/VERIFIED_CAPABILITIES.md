# Khả năng kỹ thuật đã kiểm tra

Ngày đối chiếu: 30/11/2026. Phân biệt tài liệu cho biết API/công cụ tồn tại với integration đã chạy thành công. Chưa chạy workflow AI trả phí. Bài pilot đã xuất bản qua CMS theo quyền người dùng; title, canonical, CSS ảnh và responsive được kiểm trong browser. Kiểm HTTP mới xác nhận bài và cả năm archive tag đều hoạt động và liệt kê bài. Nguồn ảnh gắn trực tiếp trên caption; trang credit thử nghiệm không xuất bản. Cloud bridge vẫn chưa kích hoạt.

| Chủ đề | Bằng chứng hiện có | Kết luận có thể dùng / phần còn thiếu |
|---|---|---|
| Codex skill | Đọc tài liệu chính thức về `SKILL.md`, progressive loading, repository `.agents/skills` | M1 đã tạo và validate repo entry skill `.agents/skills/seonomie`; không cài vào global skill directory. Nguồn skill nằm trong folder tùy ý không mặc nhiên được auto-discover |
| Codex CLI | Máy có `codex exec --help`: `--json`, `--output-schema`, `resume`, sandbox; docs non-interactive | Có hướng tích hợp runner; chưa kiểm auth/model/search/tool inventory của một child run |
| Node/SQLite | Node 24.22.1 chạy `DatabaseSync(':memory:')` và truy vấn SQLite version 3.53.4 | Driver hoạt động ở máy này; M1 đã test migration/checksum, backup/restore, lease và crash/resume. CLI sqlite3 có version khác, không lấy version CLI làm version runtime |
| Node stability | Tài liệu đúng v24.22.1 ghi SQLite stability 1.2 release candidate | Cần pin/test và giữ StorageAdapter; không đánh đồng runtime LTS với mọi API stable |
| CMS browser | Qua phiên Chrome người dùng đăng nhập: kiểm danh mục, tải ba ảnh, lưu/read-back và xuất bản bài được duyệt; CSS opt-in theo URL giữ cover 16:9/body tự nhiên, kiểm desktop/mobile; năm tag có bài trên archive | Pilot do agent thao tác, chưa là browser connector đóng gói hoặc cloud integration. UI bỏ class nhưng giữ ID; nguồn ảnh dùng link trực tiếp, không tự tạo trang credit |
| Editorial preflight | Module và CLI độc lập; 7 ca test mới đạt cùng 16 ca M1; bài pilot qua kiểm cấu trúc, gồm giới hạn 8 từ cho caption | Chưa là live M2 runner; không kiểm nguồn lịch sử, chất lượng tiếng Việt, HTTP, CSS hay trạng thái xuất bản |
| URL ảnh ngoài | URL ảnh người dùng cung cấp trả HTTP 200 và tải được trong trang thử browser; kích thước thật khác tên đường dẫn. Khung CSS 16:9 và ảnh body cao tự nhiên hoạt động | Kiểm cục bộ tại thời điểm thử; chưa kiểm từ origin website đích, chưa có downloader/connector tự động hoặc bảo đảm tuổi thọ URL |
| Hosting | Máy có `ssh`, `sftp`, `scp`, `rsync`, `lftp`; manual SFTP mô tả transfer qua SSH | Chưa chứng minh hosting đích có SSH/SFTP/FTPS, credentials hay quyền ghi; phải probe khi onboarding |
| Custom CMS API | OpenAPI mô tả HTTP interface; RFC 9110 định nghĩa semantics/idempotency | Có thể dùng contract khi site có API, không phải CMS nào cũng có; API không bắt buộc theo yêu cầu mới |
| CMS HTTP adapter | Client TypeScript + bridge PHP chạy local: auth, inventory, draft replay, sanitizer, media naming, checkpoint CAS và publish rejection; thử HTTP cách ly với mã validator CMS hiện có | Đã nghiệm thu trên một website production (01/12/2026, PHP 8.3/LiteSpeed, cấu hình bằng `SetEnv`): 401 khi thiếu/sai token, inventory, draft replay/conflict/version, upload ảnh và checkpoint CAS. Chưa nối Cloud, chưa có tự đăng; bridge mặc định tắt, chỉ quyền draft/media/checkpoint |
| Cloud/mobile | Tool kiểm môi trường trả Default environment runnable nhưng chưa gắn repo; đã viết hướng dẫn setup/secret/network/ba điểm duyệt | Chưa chạy cloud task với kết nối này, chưa kiểm mobile resume hay thông báo; không gọi đây là automation hoàn chỉnh |
| WordPress optional | Docs Application Password và REST registered meta | Hỗ trợ hướng extension; không chứng minh nhận diện mọi plugin, quyền draft/publish hoặc custom fields của site bất kỳ |
| Apple Photos optional | PhotoKit có `requestAuthorization(for:handler:)`; Swift có trên máy | Chưa xin quyền Photos, không đọc thư viện. Cần signed helper/spike và kiểm iCloud/metadata thực tế |
| Media processing | Sharp docs có binary macOS ARM64 và các OS phổ biến | Chưa cài/chạy Sharp; HEIC/EXIF/codec phải test theo bản cài; không bảo đảm mọi format |
| Skills hiện có | Đọc entrypoints, reference liên quan, script imports/CLI và fingerprint | Có tri thức biên tập để tái dùng; chưa tích hợp/test chất lượng SEO engine hoặc certify legal compliance |

## Nguồn chính thức

- [OpenAI — Build skills](https://learn.chatgpt.com/docs/build-skills.md).
- [OpenAI — Non-interactive mode](https://learn.chatgpt.com/docs/non-interactive-mode.md).
- [Node.js — Release schedule/status](https://nodejs.org/en/about/previous-releases).
- [Node.js v24.22.1 — SQLite](https://nodejs.org/download/release/v24.22.1/docs/api/sqlite.html).
- [SQLite — WAL và giới hạn network filesystem](https://www.sqlite.org/wal.html).
- [OpenAPI Specification 3.2.1](https://spec.openapis.org/oas/v3.2.1.html).
- [RFC 9110 — HTTP semantics, idempotent methods](https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2).
- [OpenSSH — sftp](https://man.openbsd.org/sftp).
- [WordPress — REST authentication](https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/).
- [WordPress — REST meta fields](https://developer.wordpress.org/rest-api/extending-the-rest-api/modifying-responses/).
- [Apple — PhotoKit authorization](https://developer.apple.com/documentation/photos/phphotolibrary/requestauthorization(for:handler:).md).
- [Apple — Image network access option](https://developer.apple.com/documentation/photos/phimagerequestoptions/isnetworkaccessallowed). Trang symbol tồn tại nhưng nội dung JS/Markdown chưa truy xuất đầy đủ trong lần kiểm tra này; chi tiết iCloud còn là yêu cầu spike.
- [Sharp — Installation](https://sharp.pixelplumbing.com/install/).

## Rủi ro cần giải quyết khi implementation

1. UI CMS đổi, draft/autosave không rõ và browser capability phụ thuộc host: playbook + read-back + scope đúng site, không hứa tự đăng trên mọi CMS ngay.
2. Upload HTML không tương đương tạo record CMS động: site contract và test routing/data trước deploy.
3. Timeout sau external write có thể thành công từ xa: ledger và reconciliation, không retry mù.
4. SQLite Node 24 còn candidate: baseline test và adapter thay thế được.
5. Quyền sử dụng skill chưa có hồ sơ đủ: không vendor toàn bộ nguồn chỉ vì thấy trên repo public.
6. Thư viện ảnh/quyền ảnh không suy từ metadata: lưu chứng cứ quyền và chuyển người dùng khi thiếu.
7. Cannibalization/EEAT/AIO không thể chứng minh bằng điểm số đơn: cần intent/evidence/human review phù hợp; không hứa ranking hoặc AI citation.


## Bổ sung xác minh ngày 30/11/2026

- Bộ kiểm evidence presentation đã có và được test: component toàn trang, excerpt, tác giả, fingerprint template/artifact, kích thước desktop/mobile, tràn ngang, ảnh/anchor và trạng thái tương tác. Không tự thu evidence, không cấp quyền hay tự xuất bản.
- Pilot CMS tương thích đã sửa shell/font của bài tạo mới và kiểm desktop/mobile; receipt nằm trong private workspace. Bridge đã bật và nghiệm thu token/API writes trên production ngày 01/12/2026; chưa nối Cloud worker/secret. Kết nối điện thoại với Mac do người dùng xác nhận, không đồng nghĩa cloud tự chạy.
