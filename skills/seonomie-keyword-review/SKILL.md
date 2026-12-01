---
name: seonomie-keyword-review
description: >-
  Rà một từ khóa trước khi viết: intent chính/phụ, bài đã có trên website, nguy
  cơ trùng chủ đề (cannibalization), khả năng xây cluster pillar/vệ tinh, rồi
  trả các phương án để người dùng quyết định. Dùng khi nhận từ khóa mới, khi
  hỏi "có nên viết bài này không", hoặc khi lập kế hoạch cluster nội dung.
user-invocable: true
argument-hint: "<từ khóa> [--site <profile>]"
license: MIT
metadata:
  version: "0.2.0"
  category: seo
---

# Rà từ khóa và chiến lược nội dung

Kết quả của skill này là **một báo cáo để người dùng quyết định**, không phải bản nháp. Không viết bài trước khi người dùng chọn phương án, kể cả khi từ khóa là chủ đề hoàn toàn mới. Hợp đồng đầy đủ: `docs/CONTENT-STRATEGY-REVIEW.md`.

## Đầu vào cần đọc

- Inventory thật của website: bài đã đăng, nháp, lịch đăng, job đang chạy, tag, chuyên mục. Ghi ngày đọc và độ phủ; phân biệt bản local với bản live. Với CMS bridge dùng lệnh `inventory` (skill `seonomie-cms-bridge`).
- Nội dung các bài có khả năng trùng: đọc trang, không chỉ so tiêu đề.
- Dữ liệu Search Console nếu có. Không có thì ghi "unknown" và chỉ kết luận *nguy cơ* trùng từ nội dung.

## Báo cáo phải có

1. Site, từ khóa, ngôn ngữ, người đọc và mục tiêu bài.
2. Intent chính/phụ và các nhóm câu hỏi, kèm nguồn quan sát. Không bịa volume, KD hay thứ hạng.
3. Bản đồ ngữ nghĩa: thực thể, cụm liên quan, câu hỏi cho từng nhánh; phần nào pillar giải thích, phần nào để vệ tinh có intent riêng.
4. Bài hiện có: URL, vai trò, phần trùng, giá trị cần giữ, đề xuất keep/update/merge/new/defer.
5. Đánh giá cluster theo lợi ích người đọc, nhu cầu khác biệt, nguồn cho từng nhánh và chi phí duy trì. Không ép mọi từ khóa thành cluster.
6. Các phương án và đánh đổi: bài độc lập, cập nhật URL cũ, cluster theo giai đoạn, tạm hoãn.
7. Mỗi intent một trang chủ sở hữu; ranh giới pillar/vệ tinh và link dự kiến.
8. Câu hỏi chờ người dùng: có xây cluster không, trang nào là pillar, có sửa bài cũ không, thứ tự viết.

## Sau khi người dùng chọn

Ghi lại lựa chọn cùng version/hash của báo cáo. Dữ liệu mới làm đổi kế hoạch (bài mới xuất hiện, đổi URL ownership) thì báo và xin duyệt lại. Duyệt chiến lược không tự cấp quyền sửa bài cũ, đổi permalink/redirect hay xuất bản.
