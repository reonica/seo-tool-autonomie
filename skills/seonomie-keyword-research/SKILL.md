---
name: seonomie-keyword-research
description: >-
  Nghiên cứu một từ khóa tiếng Việt: intent chính/phụ, câu hỏi người đọc, bản
  đồ ngữ nghĩa, bài đã có trên website và nguy cơ trùng chủ đề, khả năng xây
  cluster, rồi trả các phương án để người dùng quyết định. Dùng khi có từ khóa
  mới, khi hỏi "có nên viết bài này không", "từ khóa này trùng bài nào", hoặc
  cần ý tưởng nhóm chủ đề. Chạy được chỉ với từ khóa, không cần quyền website.
user-invocable: true
argument-hint: "<từ khóa> [domain]"
license: MIT
metadata:
  version: "0.3.0"
  category: seo
---

# Nghiên cứu từ khóa

Kết quả là **báo cáo để người dùng quyết định**, không phải bản nháp bài. Mẫu file kết quả: `references/artifacts.md` (loại `keyword-report`).

## Đầu vào — dùng cái nào có

| Có gì | Làm thế nào |
| --- | --- |
| Chỉ từ khóa (mức 0) | Phân tích intent, câu hỏi, bản đồ ngữ nghĩa từ kết quả tìm kiếm quan sát được và kiến thức chủ đề; phần "bài đã có" ghi là chưa kiểm |
| + domain công khai (mức 1) | Đọc sitemap, trang danh mục, tìm `site:` để liệt kê bài liên quan; đọc nội dung bài có khả năng trùng |
| + inventory CMS (mức 2) | Thêm nháp, bài hẹn giờ; đọc inventory qua bridge theo skill `seonomie-publish` |
| + Search Console | Dùng dữ liệu query → URL để kết luận cạnh tranh thật; bảng truy vấn–trang chạy `data:gsc-overlap` để tìm trùng |
| + volume, độ khó, SERP | Từ Keyword Planner, file người dùng xuất, hoặc `seo-dataforseo` của claude-seo; ghi nguồn và ngày |
| + `site-profile` | Lấy ngôn ngữ, người đọc, chủ đề chính của website |

Mức truy cập: `references/access-levels.md`. Nguồn dữ liệu: `references/data-sources.md`; phần cần claude-seo: `references/claude-seo.md`. Không có dữ liệu thì ghi "chưa có", không suy đoán.

## Nội dung báo cáo

1. Từ khóa, ngôn ngữ, người đọc, mục tiêu bài.
2. Intent chính/phụ và các nhóm câu hỏi, kèm nguồn quan sát. **Không bịa volume, độ khó, thứ hạng**; chỉ ghi khi có nguồn dữ liệu thật và nêu nguồn.
3. Bản đồ ngữ nghĩa: thực thể, cụm liên quan, câu hỏi theo nhánh; nhánh nào bài chính giải thích, nhánh nào đáng thành bài riêng.
4. Bài đã có: URL, vai trò, phần trùng, đề xuất giữ / cập nhật / gộp / viết mới / hoãn. Không có dữ liệu Search Console thì chỉ kết luận *nguy cơ* trùng.
5. Cluster: có đáng xây không, dựa trên lợi ích người đọc và nhu cầu khác biệt; không ép mọi từ khóa thành cluster.
6. Phương án và đánh đổi: bài độc lập, cập nhật bài cũ, cluster theo giai đoạn, hoãn.
7. Mỗi intent một trang chủ; ranh giới bài chính/bài vệ tinh.
8. Câu hỏi chờ người dùng quyết định.

Kết thúc bằng phương án đề xuất và **dừng**. Không viết bài trước khi người dùng chọn.

## Sau khi người dùng chọn

Ghi lựa chọn vào báo cáo, đặt `status: approved` cho đúng version đó. Nếu người dùng muốn viết tiếp, gợi ý `seonomie-content-write` với báo cáo này. Chọn phương án không có nghĩa là được sửa bài cũ, đổi URL hay xuất bản.
