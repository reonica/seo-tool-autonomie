---
name: seonomie-content-audit
description: >-
  Chấm chất lượng nội dung bài tiếng Việt đã có: đúng intent, đủ ý so với câu
  hỏi người đọc, thông tin còn đúng và có nguồn, trùng chủ đề với bài khác,
  trải nghiệm đọc, đạt chuẩn biên tập; rồi quyết định giữ, cập nhật, gộp, viết
  lại hay bỏ và lập kế hoạch sửa. Dùng cho một bài hoặc cả danh sách bài, khi
  bài cũ giảm lượt đọc, khi dọn nội dung trùng, hoặc trước khi viết lại.
user-invocable: true
argument-hint: "<URL | bài dán vào | danh sách URL> [từ khóa]"
license: MIT
metadata:
  version: "0.3.0"
  category: content
---

# Audit nội dung

Kết quả là `content-audit` (mẫu ở `references/artifacts.md`). Chuẩn biên tập: `references/editorial-standard.md` hoặc phần đã đổi trong `site-profile`. Skill này xem **giá trị và chất lượng nội dung**; thẻ và yếu tố trên trang thuộc `seonomie-onpage-audit`. Rà kỹ một bài thì chạy cả hai.

## Đầu vào — dùng cái nào có

| Có gì | Làm thế nào |
| --- | --- |
| Bài dán vào (mức 0) | Chấm nội dung; phần trùng với bài khác ghi "chưa kiểm" |
| URL bài (mức 1) | Đọc bài đã render; tìm bài khác cùng website có chủ đề gần |
| Danh sách URL hoặc sitemap | Audit hàng loạt: chấm nhanh từng bài theo bảng điểm, chỉ đào sâu bài có điểm thấp hoặc nghi trùng |
| `keyword-report` / từ khóa | So intent và câu hỏi cần trả lời |
| Search Console / analytics | Đánh giá theo hiệu quả thật (hiển thị, click, xu hướng) |
| `site-profile` | Chuẩn đã đổi, người đọc của website |

Mức truy cập: `references/access-levels.md`. Nguồn dữ liệu: `references/data-sources.md`; bảng truy vấn–trang của Search Console chạy `data:gsc-overlap` để tìm ứng viên trùng. Lớp kiểm E-E-A-T và cụm từ máy viết: `seo-content` của claude-seo (`references/claude-seo.md`).

## Bảng chấm

Mỗi tiêu chí 0–2 điểm (0 = không đạt, 1 = một phần, 2 = đạt), ghi bằng chứng:

| Tiêu chí | Câu hỏi |
| --- | --- |
| Đúng intent | Bài trả lời đúng điều người tìm từ khóa này cần? |
| Đủ ý | Có trả lời các câu hỏi chính? Thiếu nhánh nào? |
| Chính xác và cập nhật | Có thông tin sai, lỗi thời (giá, địa giới, quy định, sự kiện)? Có nguồn cho nhận định cần kiểm chứng? |
| Kinh nghiệm và độ tin cậy | Có trải nghiệm thật, tác giả rõ ràng, nguồn uy tín? |
| Trùng chủ đề | Có bài khác cùng website trả lời cùng intent? |
| Trải nghiệm đọc | Mở bài rõ ràng, mạch lạc, đoạn ngắn, ví dụ cụ thể, câu chữ tự nhiên? |
| Chuẩn biên tập | Độ dài, heading, kết luận, FAQ, link, ảnh theo chuẩn |
| Liên kết | Internal link đến và đi có hợp lý, có đường đọc tiếp? |

Không có dữ liệu hiệu quả thì không suy đoán lượt đọc; chỉ chấm nội dung.

## Quyết định cho từng bài

| Quyết định | Khi nào |
| --- | --- |
| Giữ | Điểm cao, không trùng; chỉ sửa nhỏ |
| Cập nhật | Đúng hướng nhưng thiếu ý, lỗi thời hoặc lệch chuẩn |
| Gộp | Trùng intent với bài khác; nêu bài giữ lại và việc chuyển hướng URL cần người có quyền làm |
| Viết lại | Sai intent hoặc chất lượng thấp nhưng chủ đề vẫn cần |
| Bỏ / noindex | Không còn giá trị cho người đọc; cần người dùng quyết định |

## Kế hoạch sửa

Với "cập nhật" hoặc "viết lại": liệt kê phần thêm, phần bỏ, thông tin cần kiểm lại, heading mới nếu cần, internal link cần thêm. Đây có thể dùng làm brief cho `seonomie-content-write`.

Dừng ở báo cáo. Quyết định gộp, bỏ, đổi URL hay chuyển hướng luôn do người dùng duyệt; skill không tự sửa hay xóa bài. Audit nhiều bài thì gợi ý đưa kết quả vào `seonomie-seo-plan`.
