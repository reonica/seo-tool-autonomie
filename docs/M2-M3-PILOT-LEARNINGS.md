# M2–M3: hợp đồng rút từ bài đầu tiên

## Hiện trạng

M1 giữ nguyên nền tảng SQLite/job/lease/checkpoint. Đã thêm **editorial preflight độc lập** dùng lại quy ước đã nghiệm thu từ pilot. Chưa có live runner tự nghiên cứu/viết bài hoặc tích hợp media/CMS/Photos end-to-end. Các file Python/PHP thử nghiệm của một website không được đóng gói thành engine chung.

Không đưa dữ liệu, đường dẫn, ảnh hoặc credentials của website thật vào source/fixture. Phiên bản bài, approval và kết quả pilot giữ trong private workspace.

## Chạy preflight nội dung

```bash
npm ci --ignore-scripts
npm run build
npm run audit:content -- /private/path/article.md /private/path/editorial-policy.json
```

Policy mẫu trung tính: `config/examples/editorial-policy.json`. Policy này là đầu vào của preflight, khác cấu hình tổng hợp của một workspace. Không lấy toàn bộ config có credentials/đường dẫn làm policy.

Preflight kiểm: Unicode, độ dài theo phép đếm công bố, một H1, số H2/H3/H4, không thêm bold vào heading, kết luận trước FAQ, mật độ hai nhóm từ khóa, số ảnh/tên/alt/caption, outbound và link FAQ. Mặc định tên/alt/caption tối đa 8 từ; caption được nhận diện là đoạn in nghiêng ngay sau ảnh standalone. Nó nhận inline Markdown với URL có ngoặc cân bằng; code block/HTML/reference link ngoài phạm vi sẽ yêu cầu review, không trả thành công hoàn toàn.

- `STRUCTURAL_PASS` / exit 0: qua các kiểm tra cấu trúc đã hỗ trợ.
- `REVIEW_REQUIRED` / exit 2: cần kiểm thủ công do cú pháp hoặc cách đặt link.
- `FAIL` / exit 1: chưa đạt quy ước, hoặc đầu vào không hợp lệ.

Kết quả có hash nội dung và policy để gắn với receipt ở bước tích hợp. Đây chưa phải một approval/job runtime mới. Không kiểm chứng lịch sử, độ tự nhiên tiếng Việt, quyền ảnh, HTTP live, CSS, inventory CMS hoặc trạng thái xuất bản. Không tạo volume/KD, không suy ra đã nghiên cứu/viết bài chỉ vì preflight đạt.

## M2: chuỗi làm việc và gate

1. Nhận profile/order; inventory có ngày/hash và phân biệt published, draft, scheduled, active job.
2. Phân tích intent/overlap/semantic/cluster và ownership. Chờ người dùng duyệt đúng plan/hash nếu website yêu cầu.
3. Brief, bố cục, evidence ledger và viết/biên tập theo giọng website. Nguồn đầy đủ có thể nằm ở ledger dù bài giới hạn số outbound.
4. Preflight nội dung; validator ngôn ngữ; preview theo template thật. Kiểm computed typography với bài mẫu tại các breakpoint.
5. Duyệt đúng bản nội dung/media; xuất gói bàn giao. Đổi nội dung sau duyệt phải làm rõ phần approval bị ảnh hưởng.

Trước khi tích hợp live runner: cần stage input/output schema, import artifact có provenance, strategy approval action riêng, invalidation theo dependency, adapter AI thực đã được chọn và các thử nghiệm crash/resume. Không dùng `review-demo` làm approval production.

## M3: tách nguồn, bộ xử lý và nơi phục vụ ảnh

Một asset có source locator và delivery locator riêng. Thiết kế dùng bốn nhóm nguồn: ảnh mạng có quyền sử dụng, Pinterest của người dùng, shared drive và Apple Photos qua connector. Tất cả hướng tới catalog dùng lại; lần đầu index, lần sau đồng bộ thay đổi. Xem [bốn nguồn và AI media library](MEDIA-STORAGE.md#11-bốn-nguồn-ảnh). Chưa có source adapter/catalog AI hoạt động. Delivery có hai chế độ:

| Chế độ | Thao tác | Khi cần xử lý |
|---|---|---|
| `managed-copy` | Nhập vào thư viện đã chọn, giữ bản gốc và bản dùng cho bài, tải lên CMS/hosting theo quyền | Cắt/đổi định dạng/kích thước khi cần; reuse bản đã đạt chuẩn |
| `external-reference` | Giữ URL file ảnh ngoài đã kiểm, lưu metadata/provenance riêng | Không bắt tải/nén lại; thumbnail có thể cắt khung hiển thị bằng CSS |

`classifyMediaUrl()` mới chỉ phân biệt một số dạng page/URL candidate. Nó không fetch, không mở khóa tài khoản và không xác nhận quyền, khả năng nhúng hay tuổi thọ URL. Link Pin/album và URL file ảnh cần được kiểm riêng. Không sửa chuỗi đường dẫn như `1200x` rồi giả định kích thước thật.

Thumbnail cần **tỷ lệ 16:9**; 1.440 × 810 là kích thước tham khảo. Không buộc ảnh gốc lớn hơn mức đó và không phóng file nhỏ chỉ để đủ pixel. Ảnh thân bài rộng 100% cột, cao tự nhiên, không cắt. Tối đa một thumbnail và hai ảnh nội dung.

Remote preflight còn cần triển khai: HTTP/redirect/MIME và magic bytes, kích thước thực, lần tải trong browser từ origin đích, CSP/referrer, loại link và thông tin hết hạn nếu biết, quyền dùng ảnh, phương án khôi phục/đổi URL. Cache header hoặc một lần HTTP 200 không tự là bảo đảm lưu trữ lâu dài. Trước khi thêm downloader tự động phải có giới hạn bytes/time/redirect và kiểm địa chỉ mạng để không fetch vào mạng nội bộ từ input ngoài.

Link chia sẻ tạm thời được dùng để nhập ảnh trước khi hết hạn; không đưa thẳng vào bài cần tồn tại lâu dài. Với ảnh tài khoản người dùng, lưu căn cứ do người dùng cung cấp; không suy quyền từ việc ảnh có thể tải được. Chưa tự scrape Pinterest hoặc dùng API không được phép.

## Bàn giao CMS/hosting

Gói cần có body HTML, title/excerpt/SEO, một cover riêng, hai ảnh trong body, alt/credit, mapping asset→URL và CSS opt-in nếu template đang cắt ảnh sai tỷ lệ. Chạy sanitizer/validator thật của CMS trên gói thử trước khi ghi record; sanitizer có thể bỏ inline style/colgroup.

Phải đi qua cả sanitizer UI và server: UI có thể bỏ class dù server giữ class, trong khi ID vẫn tồn tại. Dùng điểm móc đã nghiệm thu thay vì giả định preview local tương đương CMS. Caption hiển thị ngắn, hồ sơ nguồn riêng; đọc lại cả ba ảnh theo [các bước kiểm bắt buộc](MEDIA-STORAGE.md#41-bước-kiểm-bắt-buộc-trước-và-sau-cms). Tên upload có thể bị CMS đổi thành mã; ghi khác biệt và không lẫn tên nguồn với tên server.

Kiểm live inventory thay vì dùng database local rỗng để kết luận toàn site không có draft. Upload/reconcile media, xác nhận author/category/slug, lưu draft và đọc lại record. Chỉ publish trong phạm vi người dùng đã cho phép. Gắn nguồn trực tiếp trên tên ảnh, tính trong giới hạn outbound và giữ hồ sơ attribution riêng; không tự tạo trang credit công khai.

## Thứ tự tiếp theo

1. Hoàn tất CMS draft bài đầu tiên khi có phiên/quyền đích cần thiết; lưu receipt và các khác biệt giữa preview local và CMS.
2. Tích hợp M2/M3 theo contracts và chạy lại bài mẫu qua trạng thái/checkpoint thực; giữ preflight là một lớp kiểm, không gắn nhãn đã hoàn thành toàn engine.
3. Sau bài đầu tiên, spike Photos: trước hết nguồn export local hoặc link được người dùng cấp; helper Photos trực tiếp cần quyền macOS và kiểm iCloud-only/offline. Không yêu cầu quyền toàn thư viện chỉ để đọc một album công khai được chỉ định.

Dependencies của preflight hiện tại: TypeScript/Node và core hash/error có sẵn, không thêm package. Connector, processor và delivery adapter sẽ khai báo capability riêng thay vì làm core phụ thuộc macOS hay một nền tảng ảnh.


## Kiểm toàn trang trước xuất bản — 30/11/2026

Pilot phát hiện renderer bài tạo mới thiếu component mà bài nhập cũ đã có. Sửa nội dung HTML không sửa được thiếu sót của shell. Quy trình bắt buộc học renderer của từng loại nội dung trước ghi CMS, xác nhận tác giả, excerpt dưới30 từ và kiểm bản render đủ thành phần. File font cũng thuộc hợp đồng, không chỉ tên font trong computed CSS. Xem [workflow presentation](WEBSITE-PRESENTATION-WORKFLOW.md). Bộ audit:presentation kiểm evidence desktop/mobile và tương tác, độc lập với manuscript audit; chưa phải collector hoặc auto-publish runner.
