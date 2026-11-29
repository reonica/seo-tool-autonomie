# Architecture decision records — kế hoạch M1 đã được duyệt

Người dùng đã xác nhận kế hoạch và cho triển khai M1 ngày 29/11/2026; repo công cụ chốt tên `seo-tool-autonomie`. Các ADR ghi phạm vi và đánh đổi; các integration của milestone sau chưa được coi là đã triển khai.

| ADR | Quyết định đề xuất | Lý do / đánh đổi / kiểm chứng |
|---|---|---|
| 001 | Ba lớp core engine, extensions, private workspace; một repo sản phẩm riêng | Đúng phạm vi người dùng; contract dùng chung, dữ liệu riêng không phân phối; private workspace không phải npm package |
| 002 | TypeScript + Node 24 LTS, CLI trước | Phù hợp môi trường hiện tại, HTTP/HTML/media ecosystem; thêm dashboard sau khi workflow ổn định; không cần hai runtime cho core |
| 003 | SQLite một DB/workspace, mọi record có website scope | Local-first, transaction và resume đơn giản; không dành cho concurrent writers nhiều host; migrate PostgreSQL nếu nhu cầu thật xuất hiện |
| 004 | `node:sqlite` qua StorageAdapter, pin baseline | Giảm native npm dependency nhưng Node 24 còn release candidate; M1 phải kiểm migration, lock, backup/restore và clean install; thay driver nếu không đạt |
| 005 | State machine xác định bằng code; AI trả artifact có schema | Policy/checkpoint không phụ thuộc prompt; thêm validation và invalidation; skill không được tự chuyển trạng thái publish |
| 006 | Codex adapter đầu, không ràng buộc model/vendor trong core | Tận dụng công cụ hiện có; runner/headless không mặc nhiên có tools của chat; cần capability probe và demo offline |
| 007 | CMS tự build ưu tiên, browser và hosting là hai chế độ chính; API optional | Phản ánh cách vận hành của người dùng, không bắt xây API mới; UI dễ đổi, deploy file cần biết routing/build/data; mỗi adapter có acceptance riêng |
| 008 | Browser bridge sử dụng phiên người dùng đã đăng nhập qua host được cấp quyền | Không sao chép cookie/password; cần máy bật và session hợp lệ; standalone CLI không được hứa có sẵn browser automation |
| 009 | SiteExporter tách HostingTransport | Nội dung/route manifest tách upload; HTML không thay database CMS; dry-run và backup trước external write; rollback theo khả năng hosting |
| 010 | Draft/local preview mặc định; publish/schedule production cần policy rõ ràng | Lần đầu không autopublish. Duyệt ràng buộc hash + site + target + action; đổi artifact sau duyệt phải duyệt lại |
| 011 | Operation ledger + reconcile kết quả không rõ, không blind retry | Tránh draft/upload/click publish trùng; khi remote không hỗ trợ idempotency, có thể cần người kiểm thay vì exactly-once giả định |
| 012 | Skill là tri thức/thao tác, code là kiểm tra quy tắc và side effects | Giữ prompt ngắn; không biến checklist SEO thành bằng chứng kỹ thuật đã chạy; phân biệt self-review và independent audit |
| 013 | Local media đầu; Apple Photos là extension sau MVP | Core đa nền tảng, không clone thư viện; Photos cần spike permission/signing/cloud metadata; vision cloud explicit opt-in |
| 014 | ContentArtifact trung lập + renderer theo CMS/site | Bài viết, metadata, link, media là dữ liệu có cấu trúc; xuất HTML/Markdown/blocks theo đích; không hardcode Blogger body rules trong core |
| 015 | Evidence ledger + coverage + unknown states | Thiếu dữ liệu không trở thành PASS; không bịa metrics/experience; semantic score không tự quyết cannibalization; sources gắn từng claim |
| 016 | Mở rộng theo nhu cầu, không microservices/queue server/vector DB ngay | Giảm cài đặt và vận hành; single writer/limited concurrency đủ MVP; phân phối cloud/multi-user cần ADR mới |
| 017 | Giấy phép tách khỏi visibility và quyền sở hữu | Public phù hợp kế hoạch chia sẻ nhưng không thay license; chưa vendor skill thiếu provenance; quyết định license trước release |

## Quyền và approval

Quyền đọc thư mục skill, nghiên cứu nguồn và ghi tài liệu local đã được người dùng cấp. Thiết kế ba lớp và ưu tiên CMS custom/hai chế độ xuất bản đã được người dùng xác định. Kế hoạch M1 đã được xác nhận trong chat; tiếp tục các việc M1 đã được giao mà không xin lại quyền.

Nguồn của mốc này: [handover, phần 16](../project_handover.md), “Chỉ bắt đầu implementation sau khi người dùng xác nhận kế hoạch.”

Đã chốt cho M1: TypeScript/Node, SQLite qua adapter, repo công cụ riêng, Vietnam-first defaults và core/extensions/private workspace. Việc chốt khi đến milestone tương ứng: đích pilot và quyền CMS/hosting. Việc có thể chốt sau: license cuối, public release, provider AI trả phí/vision, Photos, GSC, automatic publishing. Không cần có credentials hosting hoặc mở CMS ở bước discovery.

Khi triển khai connector cho website thật mới thu thập URL CMS, playbook UI hoặc template/routing hosting và quyền truy cập tương ứng. Đó là onboarding của đích cụ thể, không phải điều kiện để tiếp tục viết tài liệu kiến trúc dùng chung.
