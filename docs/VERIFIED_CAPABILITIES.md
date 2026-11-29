# Khả năng kỹ thuật đã kiểm tra

Ngày đối chiếu: 29/11/2026. Phân biệt tài liệu cho biết API/công cụ tồn tại với integration đã chạy thành công. Chưa chạy workflow AI trả phí, chưa thao tác CMS, chưa đăng bài hoặc đẩy file lên hosting.

| Chủ đề | Bằng chứng hiện có | Kết luận có thể dùng / phần còn thiếu |
|---|---|---|
| Codex skill | Đọc tài liệu chính thức về `SKILL.md`, progressive loading, repository `.agents/skills` | M1 đã tạo và validate repo entry skill `.agents/skills/seonomie`; không cài vào global skill directory. Nguồn skill nằm trong folder tùy ý không mặc nhiên được auto-discover |
| Codex CLI | Máy có `codex exec --help`: `--json`, `--output-schema`, `resume`, sandbox; docs non-interactive | Có hướng tích hợp runner; chưa kiểm auth/model/search/tool inventory của một child run |
| Node/SQLite | Node 24.22.1 chạy `DatabaseSync(':memory:')` và truy vấn SQLite version 3.53.4 | Driver hoạt động ở máy này; M1 đã test migration/checksum, backup/restore, lease và crash/resume. CLI sqlite3 có version khác, không lấy version CLI làm version runtime |
| Node stability | Tài liệu đúng v24.22.1 ghi SQLite stability 1.2 release candidate | Cần pin/test và giữ StorageAdapter; không đánh đồng runtime LTS với mọi API stable |
| CMS browser | Chat hiện tại có công cụ browser/computer use trong tool inventory | Chưa chọn CMS hay mở phiên; không bảo đảm host người cài/CLI độc lập có tool này |
| Hosting | Máy có `ssh`, `sftp`, `scp`, `rsync`, `lftp`; manual SFTP mô tả transfer qua SSH | Chưa chứng minh hosting đích có SSH/SFTP/FTPS, credentials hay quyền ghi; phải probe khi onboarding |
| Custom CMS API | OpenAPI mô tả HTTP interface; RFC 9110 định nghĩa semantics/idempotency | Có thể dùng contract khi site có API, không phải CMS nào cũng có; API không bắt buộc theo yêu cầu mới |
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
