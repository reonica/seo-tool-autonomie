<!-- Sinh tự động từ shared/references/skill-map.md. Sửa bản gốc rồi chạy: npm run skills:sync -->

# Bản đồ skill SeoNomie

Mỗi skill dùng được một mình. Khi cài cả bộ, chúng nối với nhau qua file kết quả (`artifacts.md`). Người mới chỉ cần nói việc muốn làm; skill `seonomie` sẽ chọn skill phù hợp.

| Muốn làm | Skill | Đầu vào tối thiểu | Đầu ra |
| --- | --- | --- | --- |
| Nghiên cứu một từ khóa, xem có nên viết, trùng bài nào | `seonomie-keyword-research` | Từ khóa | `keyword-report` |
| Viết bài mới (kèm brief) | `seonomie-content-write` | Từ khóa hoặc brief | `content-brief`, `draft` |
| Chọn và đặt tên ảnh, ghi nguồn | `seonomie-media` | Chủ đề bài hoặc `draft` | `media-manifest` |
| Đưa bài lên website (file, CMS, bridge) | `seonomie-publish` | `draft` hoặc bài có sẵn | `publish-package` |
| Kiểm bài hiển thị đúng trên website | `seonomie-presentation` | URL bài nháp/đã đăng + URL bài mẫu | `page-check` |
| Lên kế hoạch nội dung SEO, lộ trình cluster cho website/chủ đề | `seonomie-seo-plan` | Chủ đề hoặc domain + mục tiêu | `content-plan` |
| Rà on-page một URL (title, meta, heading, từ khóa, link, ảnh) | `seonomie-onpage-audit` | URL hoặc HTML dán vào | `onpage-audit` |
| Chấm chất lượng bài có sẵn, quyết định cập nhật/gộp/viết lại | `seonomie-content-audit` | URL, bài dán vào, hoặc danh sách bài | `content-audit` |
| Lên kế hoạch off-page, backlink, lan tỏa nội dung | `seonomie-offpage` | Domain hoặc `content-plan` | `offpage-plan` |
| Làm trọn quy trình từ một từ khóa | `seonomie` | Từ khóa + website | Tất cả các file trên |

Phân biệt hai skill audit: `seonomie-onpage-audit` xem các yếu tố trên trang (thẻ, heading, từ khóa, link, ảnh); `seonomie-content-audit` xem chất lượng và giá trị nội dung (đúng intent, đủ ý, còn đúng không, trùng bài khác) và ra quyết định cho bài. Rà một bài kỹ thì chạy cả hai.

Phần cần số liệu đo đạc hoặc kỹ thuật sâu (phân tích hồ sơ backlink, Search Console, volume, technical SEO, schema chi tiết): bộ `claude-seo`, xem `claude-seo.md`. Nguồn dữ liệu và cách đưa vào: `data-sources.md`.

## Ba điểm duyệt khi chạy trọn quy trình

1. **Chiến lược** sau `keyword-report`: người dùng chọn phương án.
2. **Nội dung và ảnh** sau `draft` + `media-manifest`.
3. **Xuất bản** sau `publish-package` + `page-check`: người có quyền xuất bản trong CMS.

Khi chạy riêng một skill, điểm duyệt nằm ở cuối skill đó: trả kết quả và dừng, không tự chạy skill tiếp theo nếu người dùng không yêu cầu.
