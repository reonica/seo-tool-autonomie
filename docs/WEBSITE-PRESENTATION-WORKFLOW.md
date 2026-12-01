# Học cấu trúc website trước khi đưa bài lên CMS

Đọc cùng CONTENT-EDITORIAL-STANDARDS.md. Đây là bước bắt buộc của pilot có Codex hỗ trợ; bộ kiểm bằng chứng đã có, bộ tự thu thập và runner xuất bản tự động chưa được tích hợp.

## 1. Lập hợp đồng riêng cho website và loại nội dung

Trước lần ghi CMS đầu tiên, chọn một trang đã xuất bản đúng chuẩn, đọc HTML, CSS, JavaScript và renderer đang sở hữu trang đó. Nếu có thể, so sánh cả bài nhập cũ và bài tạo mới: hai đường render có thể khác nhau. Đối với sản phẩm, lập hợp đồng sản phẩm riêng, không áp template blog.

Ghi trong private workspace: origin, URL mẫu, hash/commit của template và CSS, breakpoint, selector và chủ sở hữu từng component, trường CMS tương ứng, hành vi của sanitizer, đích xuất bản, quy tắc ảnh và link. Khi renderer/CSS đổi, học lại và tạo fingerprint mới. Không ghi thương hiệu thật, tên tác giả hoặc URL dự án vào core/examples công khai.

Hợp đồng bài blog kiểm cả breadcrumb, liên kết chuyên mục, title/chapeau, byline/hồ sơ tác giả, mục lục/sidebar, tag, bài liên quan, góp ý, sao chép liên kết, header/footer và media. Component chỉ được bỏ khi website không có hoặc người dùng đã chốt việc bỏ, kèm lý do trong hợp đồng; không bỏ để làm xanh báo cáo.

## 2. Chuẩn bị HTML theo đúng nơi tiếp nhận

- CMS body editor: xuất `content.html` chứa thân bài và ảnh/chú thích. Các trường title, excerpt, author, category, tags, cover, SEO nằm trong payload riêng. Template CMS dựng phần còn lại.
- Full-page hosting export: có thể chuẩn bị toàn bộ HTML nếu adapter hỗ trợ và template đã được xác minh. Ghi đúng một đích đã duyệt; giữ shared header/footer và asset URL.
- Không dán cả `html/head/body`, menu, script hoặc form vào body editor rồi giả định giao diện còn nguyên. Sanitizer có thể loại class/style/form/script. Đọc lại dữ liệu đã lưu và HTML đã render.

Mô tả ngắn phải **dưới 30 đơn vị phân cách bởi khoảng trắng** (tối đa 29), riêng với meta description và đoạn mở đầu thân bài. Xác nhận tác giả trong order/profile; không mặc định tên đăng nhập CMS là tên tác giả. Ưu tiên hồ sơ tác giả đã có, không đoán slug; module nhiều tác giả sẽ được bổ sung riêng.

Tag tối đa 5, đối chiếu inventory và hiển thị chip/link trong bài. Bài liên quan lấy từ nội dung đã xuất bản, loại chính bài hiện tại, ưu tiên ngữ cảnh/intent và kiểm thủ công độ liên quan; cùng tag rộng chưa đủ chứng minh liên quan sâu.

## 3. Kiểm trước khi ghi và trước khi xuất bản

1. Lưu bản HTML/payload và hash; chạy kiểm biên tập, excerpt, author, taxonomy, media và link. Nếu template chưa hỗ trợ đủ component, sửa renderer và kiểm trên môi trường riêng trước.
2. Sao lưu source và dữ liệu CMS phù hợp. Lưu nháp, đọc lại record; không coi input nguyên bản là output đã lưu.
3. Render bản nháp bằng renderer thật. Preview tắt script/form/snippet phải ghi rõ giới hạn; dùng staging/local output tương đương production để kiểm các phần đó. Không kết luận đầy đủ từ preview tĩnh bị vô hiệu hóa.
4. So với bài chuẩn trên desktop và mobile thật sự (ghi chiều rộng quan sát, không chỉ nhãn thiết bị): font/size/weight/line-height, sidebar, breadcrumb, mục lục, tag, tác giả, related, feedback, copy, ảnh và bảng rộng 100%, không tràn ngang. Ảnh lazy phải cuộn đến để xác nhận tải được.
5. Bấm link chuyên mục/tác giả/tag và đọc đích; bấm mục lục và kiểm target không bị header che; bấm copy và quan sát kết quả; kiểm validation của form với trường trống. Không gửi góp ý/email giả để thử form production. Đừng ghi đã xác minh clipboard nếu mới thấy toast.
6. Ghi evidence rồi chạy `npm run audit:presentation -- <policy.json> <evidence.json>`. Không xuất bản khi FAIL hoặc còn phần chưa kiểm; xử lý giới hạn của công cụ trước. Phép kiểm này chỉ xác nhận dữ liệu evidence đạt hợp đồng, không chứng thực evidence, không cấp quyền đăng và không tự thao tác trình duyệt.
7. Sau duyệt và xuất bản, đọc lại trang công khai, archive và ảnh; chạy lại kiểm toàn trang với cùng artifact/template. Nếu lỗi, giữ receipt và bản khôi phục, sửa hoặc rollback có đối chiếu dữ liệu mới. Không đánh dấu hoàn tất chỉ vì HTTP 200.

`PresentationPolicy` và `PresentationEvidence` ở `core-engine/src/editorial/presentation.ts` mô tả định dạng đầu vào. Policy gắn origin, loại nội dung, trang mẫu, template fingerprint, artifact SHA-256, tác giả và các component/hành vi bắt buộc. Evidence cần desktop >=1.024 px, mobile <=480 px, kích thước tài liệu, component count, anchor/ảnh, đối chiếu typography/media và trạng thái kiểm thao tác. Trường thiếu hoặc unverified sẽ chặn pass. Hash artifact là hash gói được duyệt; ghi riêng hash HTML sau sanitizer, không tráo hai loại hash.

## 4. Nguồn ảnh và nơi phân phối

Tách nguồn tuyển chọn (Photos, Pinterest, album, web có quyền dùng) khỏi URL hiển thị. Chọn `external-reference` hoặc `managed-copy` cho từng asset trước upload.

URL ngoài tiết kiệm dung lượng/băng thông hosting cho file đó, nhưng vẫn cần kiểm quyền dùng/nhúng, HTTPS, response thực là ảnh, kích thước, khả năng tải từ trang đích, expiry, CSP/referrer và 16:9 của thumb. HTTP 200 hôm nay không bảo đảm URL tồn tại lâu dài; tên domain thuộc dịch vụ lớn cũng chưa phải cam kết lưu trữ cho website của mình. CSS crop không tự giảm dung lượng tải của ảnh nguồn.

Ưu tiên external-reference khi là URL phân phối công khai phù hợp, chủ sở hữu chấp nhận phụ thuộc và đã kiểm; lưu source/provenance và đường thay thế trong thư viện đã chọn. Không tự tải rồi nhân bản mọi ảnh nếu người dùng chọn nhúng ngoài. Với link tạm, cần xử lý ảnh hoặc cần kiểm soát lâu dài, dùng managed-copy lên hosting/CDN do chủ website quản lý. Thư viện gốc/dùng chung vẫn nằm ngoài bộ tool theo MEDIA-STORAGE.md. CDN/object storage riêng là lựa chọn phát triển sau, chưa mua hay kích hoạt dịch vụ trả phí.

Tài liệu kiểm tra ngày 30/11/2026:

- [Blogger: thêm ảnh](https://support.google.com/blogger/answer/41641?hl=en): ảnh upload vào Blogger có cơ chế nén/tối ưu riêng và không tính vào quota Google. Không suy ra mọi hotlink bên ngoài đều được Blogger sao chép hoặc bảo đảm vĩnh viễn.
- [Google Photos API best practices](https://developers.google.com/photos/overview/best-practices): baseUrls API hết hạn khoảng 60 phút; không áp thời hạn này cho mọi link album giao diện. Không dùng baseUrl API làm src lâu dài.
- [MDN: CSP img-src](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/img-src): cấu hình website có thể giới hạn nguồn ảnh được tải.

Khuyến nghị: hỗ trợ cả hai chế độ, dùng Photos/Pinterest để tuyển chọn; file hiển thị dài hạn ưu tiên URL do chủ website kiểm soát khi độ bền quan trọng. Chốt chính sách với người dùng theo nhu cầu dung lượng, quyền ảnh và khả năng khôi phục; không mặc định “hotlink là bị cấm” hoặc “mua gói Photos là có CDN vĩnh viễn”.
