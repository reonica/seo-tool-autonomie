# M2 — review chiến lược trước brief và writing

Yêu cầu bổ sung ngày 29/11/2026: khi nhận keyword, ngoài rà trùng/search intent, cần đánh giá khả năng xây cluster, xem nội dung đã có và gửi người dùng quyết định trước khi lập brief/viết. Đây là **hợp đồng workflow cho M2**, chưa phải live runner đã được triển khai trong M1.

## Vị trí trong workflow

Order → inventory + coverage → intent/cannibalization candidates → cluster assessment → **người dùng quyết định** → brief/layout/evidence/writing/audit.

Research trước gate chỉ phục vụ đánh giá hướng đi và khả năng có nguồn, không tạo bản thảo được coi là đã duyệt chiến lược. Site yêu cầu review chiến lược thì gate áp dụng cả khi kết quả keyword là NEW_TOPIC.

## Báo cáo cần có

- Profile/site, keyword, locale, audience và mục tiêu nội dung.
- Inventory đã đọc: nguồn, thời điểm/hash, published/draft/scheduled/active-job coverage; phân biệt bản local và live.
- Intent chính/phụ, các nhóm câu hỏi, nguồn quan sát; không bịa volume/KD/rank. Mẫu kết quả search không tự là SERP thứ hạng Google tại một vị trí cụ thể.
- Bản đồ semantic: thực thể, từ/cụm liên quan và câu hỏi cho từng nhánh; đánh dấu phần pillar giải thích, phần dành cho vệ tinh có intent riêng và bài hiện có sở hữu chủ đề. Không sinh hàng loạt URL hoặc giả lập số liệu LSI để lấp bản đồ.
- Bài hiện có: URL, vai trò, nội dung bao phủ, overlap, giá trị giữ lại, lỗi/câu cần kiểm chứng và đề xuất keep/update/merge/new/defer.
- Đánh giá cluster: lợi ích cho người đọc, nhu cầu khác biệt, nguồn cho mỗi nhánh, tài sản sẵn có, chi phí duy trì; không dùng số lượng keyword hoặc similarity threshold làm lý do duy nhất.
- Các phương án có đánh đổi: bài độc lập, cập nhật URL cũ, cluster theo giai đoạn, tạm hoãn vì thiếu nguồn/coverage.
- Topic ownership: một trang chính cho mỗi intent; ranh giới pillar/satellites và links dự kiến; phân biệt bài blog với mục trong sách/trang nguồn.
- Các quyết định chờ người dùng: có xây cluster không, trang nào là pillar, có được sửa bài cũ không, scope và thứ tự.

Chỉ kết luận **nguy cơ overlap/cannibalization** từ nội dung khi không có dữ liệu query→URL; không báo đã xác nhận cạnh tranh thứ hạng. Thiếu GSC không chặn mọi nghiên cứu, nhưng giới hạn quyết định thay đổi URL hoặc hợp nhất trang.

## Gate và provenance dự kiến

Live runner M2 sẽ dùng trạng thái job `WAITING_APPROVAL`, reason `CONTENT_STRATEGY_REVIEW_REQUIRED`. Approval ràng buộc site, keyword/order, plan hash, inventory version và hành động `approve-content-strategy`; không dùng approval `review-demo` của M1 cho bước này. Đổi scope/phương án/URL ownership sau duyệt phải review lại phần ảnh hưởng.

Quyết định chiến lược không mặc nhiên cấp quyền sửa CMS, đổi permalink/redirect, cập nhật reverse links hoặc publish. Các side effect vẫn theo quyền đã có cho tác vụ/đích cụ thể. Báo cáo pilot thủ công chỉ ghi `reviewStatus: PENDING_USER_DECISION`, không giả lập một job M2 đã chạy tự động.

## Acceptance bổ sung

1. Keyword rộng có nhiều intent con và nội dung sẵn có → trả phương án cluster + ownership trước brief, không tự viết ngay.
2. Keyword hẹp không đủ nhu cầu khác biệt → có thể đề xuất bài độc lập hoặc update, không ép mọi keyword thành cluster.
3. Site yêu cầu strategy review: NEW_TOPIC cũng phải chờ; thiếu approval không sinh brief/writing stage.
4. Unknown drafts/scheduled/GSC được báo unknown; dữ liệu mới thay đổi plan sẽ invalidation approval liên quan.
5. Pilot website thật nằm private; source/tests/examples generic dùng dữ liệu trung tính.
