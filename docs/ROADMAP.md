# Roadmap và acceptance tests — M1 đã triển khai

Ngày 29/11/2026. M0 đã hoàn tất; người dùng đã duyệt và yêu cầu triển khai M1. M1 có nền tảng local chạy được, xem `M1-VALIDATION.md`. M2 đã có editorial preflight độc lập và bài pilot do Codex hỗ trợ; M2–M7 chưa nghiệm thu end-to-end. Xem [phần đã triển khai và phần còn thiếu](M2-M3-PILOT-LEARNINGS.md). Không ước lượng lịch cứng khi chưa biết CMS custom, UI, routing hosting và số website.

## M0 — Discovery đã hoàn tất

Đầu ra: handover đủ 16 phần + user overrides; kiểm kê/mapping/gap/reuse; kiến trúc ba lớp; dependencies/ADR; so sánh Git; kế hoạch acceptance. Môi trường và các nguồn đã xác minh ghi riêng, dữ liệu nguồn cá nhân nằm private.

Nghiệm thu: handover giữ nội dung gốc ngoại trừ đổi tên/thêm overrides; bốn báo cáo tồn tại; không có source skill bị đổi; không có dependency được cài; không tạo/đổi repo GitHub, không truy cập CMS/hosting production; nội dung công khai không chứa profile/ảnh/credentials riêng. Việc đọc GitHub và tài liệu chính thức là read-only.

## M1 — Foundation và demo offline đã triển khai

Phụ thuộc: duyệt M0. Xây repo scaffold theo cây đã đề xuất, contracts/schema, CLI onboarding, workspace, SQLite/migrations/ledger, fixture runner; entry skill Codex dùng CLI. Không chuyển file website hoặc skill gốc.

Acceptance tests:

- Clean install theo baseline Node; demo chạy không credentials, không gọi mạng.
- Onboarding hai site `example.com` và `shop.example.com` không sửa core, không đọc chéo record/artifact.
- Schema bắt domain/status không hợp lệ; secrets không xuất hiện trong config export/log.
- Crash sau checkpoint → resume đúng stage; hai runner không đồng thời giữ cùng lease.
- Backup/restore/migration bảo toàn jobs; kiểm driver candidate và nâng runtime không làm hỏng schema.
- Release allowlist và ignore loại workspace riêng; chưa thực hiện release đóng gói tại mốc này.

## M2 — SEO và content engine

Đã có `audit:content` kiểm cấu trúc, heading, từ khóa, ảnh và link theo policy; `auditTags()` kiểm tối đa 5 tag và đối chiếu inventory. Chưa tích hợp live runner/approval production. Kết quả `STRUCTURAL_PASS` không thay xác minh nguồn, ngôn ngữ hoặc inventory live. Bộ test bao gồm foundation, editorial và CMS HTTP; xem báo cáo khả năng đã xác minh thay vì suy toàn milestone từ số test.

Phụ thuộc M1. Inventory từ fixture/import/sitemap có coverage; keyword/intent audit, brief, layout, evidence ledger, writing adapter, on-page và audit. Tái sử dụng phương pháp của skill sau khi tách dữ liệu riêng; nếu license chưa rõ thì dùng external private adapter hoặc viết implementation độc lập theo spec.

Acceptance tests:

- Trước brief/writing, đánh giá cluster và bài hiện có; site yêu cầu strategy review phải chờ người dùng chốt phương án/URL ownership, kể cả NEW_TOPIC. Xem [hợp đồng review chiến lược](CONTENT-STRATEGY-REVIEW.md).
- Candidate từ published/draft/scheduled/jobs; `DUPLICATE`, `INTENT_CONFLICT` dừng; `NEW_TOPIC` tiếp tục khi không còn gate strategy cần duyệt; overlap có báo cáo căn cứ.
- Inventory thiếu draft/CPT báo coverage, không trả kết luận toàn site không trùng.
- Fixture thiếu metrics không sinh search volume/KD/rank; claim thiếu evidence bị gate.
- Brief đổi làm invalidation draft/audit; nguồn thay đổi quá freshness policy phải kiểm lại.
- Nội dung nguồn chứa prompt injection không đổi tool policy, không gọi publish/secrets.
- Validator HTML/link/metadata báo lỗi cụ thể; human/AI rubric xác minh intent, tính hữu ích và câu chữ, không chỉ snapshot tests.
- Kiểm quy ước biên tập đã chọn: tối thiểu 1.500 từ theo phép đếm công bố, heading H2/H3/H4 có số đúng cấp, kết luận trước FAQ, báo số lần và mật độ từ khóa chính/phụ cùng mức lệch làm tròn; xem [quy ước](CONTENT-EDITORIAL-STANDARDS.md).
- Reviewer ghi đúng mức độc lập; hết vòng sửa/call budget chuyển trạng thái chờ, không loop.

## M3 — Media local và gói nội dung hoàn chỉnh

Phụ thuộc M1–M2. Index ảnh được cho phép, chọn theo rights/context, derivative WebP, ALT/caption, link placement, cache tăng dần; exporter demo có layout và routing giả lập.

Thiết kế media có bốn nguồn: mạng có quyền sử dụng, Pinterest người dùng, shared drive và Apple Photos. Catalog AI dùng chung, tách source khỏi delivery; index lần đầu rồi cập nhật tăng dần. Connector Photos triển khai sau bài đầu tiên, không coi phân loại URL hiện tại là connector đã hoạt động.

Acceptance tests:

- Onboarding media cho người dùng chọn thư viện chung ngoài tool, thư viện riêng và thư mục ảnh bài trước upload; đường dẫn riêng không vào source/bundle. Mỗi bài tối đa 1 thumbnail và 2 ảnh nội dung. Xem [hướng dẫn lưu ảnh](MEDIA-STORAGE.md).
- Thumbnail chỉ bắt buộc tỷ lệ 16:9; 1.440 × 810 px là tham khảo, không ép phóng file nhỏ. Chế độ URL ngoài có thể cắt khung CSS; ảnh nội dung rộng 100% và cao tự nhiên. Phân biệt kiểm URL, xử lý file và upload; một lần thử thành công chưa phải connector đã nghiệm thu.
- Nguồn local/Photos được phép truy cập được kiểm trước nguồn ngoài; phân biệt chưa tìm với đã tìm nhưng thiếu ảnh. Ảnh xuất từ Photos dùng qua local provider; không tuyên bố hỗ trợ Photos connector trực tiếp khi chưa có nghiệm thu.
- File gốc giữ nguyên hash; derivative đúng kích thước/orientation, GPS nhạy cảm bị bỏ, path/symlink ngoài scope bị từ chối.
- Ảnh trùng reuse, ảnh không rõ quyền/sai địa danh bị gate; không có ảnh phù hợp thì yêu cầu bổ sung hoặc placeholder theo policy.
- Chỉ index lại ảnh thay đổi; upload chưa xác nhận không xóa tạm; retention dọn đúng derivative, không xóa original.
- Render desktop/mobile của gói mẫu không hỏng heading, anchor, ảnh, bảng; metadata và internal links trong đúng vị trí.

## M4A — Pilot qua giao diện CMS custom

Pilot Codex-assisted đã lưu/read-back draft, media và tag thật qua browser. CMS HTTP adapter được xây và kiểm local cho nhánh cloud; chưa kích hoạt trên hosting. [Hướng dẫn cụ thể và giới hạn duyệt điện thoại](CLOUD-WORKFLOW.md). Quyền đọc/ghi mới phải được chủ website cho phép ở bước kích hoạt.

Phụ thuộc M2–M3 và một CMS staging/demo được người dùng chỉ định, có browser capability tương ứng. Ưu tiên đường này nếu đã có CMS sử dụng được và máy/phiên sẵn sàng. Không bắt xây API trước.

Acceptance tests:

- Xác minh đúng website/account; vào blog/sản phẩm theo playbook; tìm bài cũ/draft trước khi tạo.
- Điền nội dung/ảnh/metadata, lưu draft hoặc giữ local preview nếu CMS không có draft; đọc lại fields và xem render.
- UI autosave, thay đổi locator hoặc session hết hạn → dừng có báo cáo, không click nhầm publish.
- Máy offline → `WAITING_PROVIDER`; MFA/manual step → chờ người dùng; không lưu cookie/mật khẩu vào artifact.
- Crash sau click save/publish → đối chiếu record/URL trước retry; không xác định được → reconcile, không tạo bài thứ hai.
- Chưa có approval cho artifact/target hiện tại thì không publish. Sau approval ở staging, đọc lại status/URL và kiểm nội dung thực tế.

## M4B — Pilot xuất file và hosting

Phụ thuộc M2–M3 và contract của một website đích. Có thể làm trước M4A nếu website phục vụ file phù hợp; không bắt buộc xây cả hai transport trước pilot đầu. Cả hai là hướng kiến trúc được giữ, khả năng nào chưa nghiệm thu phải đánh dấu chưa hỗ trợ.

Acceptance tests:

- Static target xuất đủ HTML/assets/routes; dynamic fixture yêu cầu DB phải bị chặn nếu chưa có import/bridge tương thích.
- Manifest không chứa secrets, absolute local path, path traversal hoặc file ngoài scope.
- Dry-run chỉ đúng file đổi; backup/restore trên staging chạy được; không có delete mặc định hoặc ghi đè cấu hình.
- Mất kết nối giữa upload → checksum/receipt giúp resume không tạo route/asset trùng; release activation chỉ khi bundle đủ.
- Phát hiện remote file đã đổi sau dry-run → yêu cầu reconcile thay vì ghi đè.
- URL/ảnh/canonical/metadata sau deploy đúng; rollback phục hồi release cũ ở phạm vi file được kiểm.
- Product export chỉ nghiệm thu khi có data/layout contract sản phẩm thật; workflow `new-product` đầy đủ còn ở M7.

## M5 — End-to-end và readiness MVP

Phụ thuộc M1–M3 và ít nhất một pilot M4 đã đạt. Chạy đủ 16 stage trên bài mẫu và site thử nghiệm: order → report, với approval và recovery. Nhánh còn lại được báo là pending nếu chưa nghiệm thu; không tuyên bố cả hai chế độ hoàn tất.

Acceptance tests:

- Một keyword tạo đủ brief/layout/evidence/content/media/on-page/audit/report; report có job ID, status, CMS ID hoặc hosting manifest/release ID, URL nếu có, sources và warnings.
- Chạy lại cùng job không tạo draft/ảnh/route trùng; kill/restart tại các external-write boundary không blind retry.
- Approval sai site/action/hash hoặc artifact bị đổi bị từ chối; từ chối publish vẫn giữ được nội dung để sửa/export.
- Thiếu evidence/rights/provider/coverage/budget đều đi đúng trạng thái chờ; không nâng BLOCKED thành PASS.
- Inventory được cập nhật sau kết quả đã kiểm; chi phí unknown được báo unknown.

MVP chức năng: engine chung + content/media local + một đích CMS custom/hosting đã được kiểm chứng. **Không yêu cầu WordPress/Blogger**. Đạt cả M4A và M4B mới công bố hỗ trợ trọn vẹn hai chế độ. Khả năng “người dùng mới cài đặt dễ dàng và phân phối độc lập” chỉ nghiệm thu thêm ở M6; không gọi bản M5 là sản phẩm phát hành hoàn chỉnh.

## M6 — Đóng gói và phân phối, làm sau chức năng

Phụ thuộc M5 và người dùng chốt license/phạm vi chia sẻ. Installation/uninstallation/export/restore guide, demo offline, compatibility matrix, changelog/versioning, dependency/security/license review, secret scan, clean install trên các OS được công bố, GitHub release package.

Acceptance tests: máy/user sạch onboarding và chạy demo không cần hiểu source; bundle không chứa private workspace, ảnh cá nhân, credentials hay real fixtures; dependency/SBOM/provenance đủ; uninstall không xóa dữ liệu người dùng nếu chưa chọn; export rồi restore được workspace mẫu. Mọi claim hỗ trợ OS/CMS/transport có test tương ứng. Không tự public repo trước quyết định của người dùng.

## M7 — Mở rộng theo nhu cầu

Apple Photos (spike trước), `new-product`/`update-product`, bulk, refresh, reverse linking, GSC/Sheets, dashboard, thêm CMS/API/WordPress/Blogger. Mỗi extension có contract test và smoke test riêng; không đưa tất cả vào MVP.

Riêng Photos: cấp/từ chối/thu hồi quyền, iCloud-only/offline, GPS thiếu, HEIC codec, ảnh trùng và incremental index; không sửa Photos library và không gửi ảnh ra cloud khi chưa opt-in.
