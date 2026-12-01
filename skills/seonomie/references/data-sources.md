<!-- Sinh tự động từ shared/references/data-sources.md. Sửa bản gốc rồi chạy: npm run skills:sync -->

# Nguồn dữ liệu

Skill SeoNomie chạy được khi không có số liệu: khi đó chỉ phân tích định tính và nói rõ là không có số liệu. Khi có dữ liệu, dùng theo bảng dưới. Mọi con số trong báo cáo phải kèm **nguồn, khoảng thời gian và ngày lấy**.

| Nguồn | Cho biết | Người dùng đưa thế nào | Dùng ở |
| --- | --- | --- | --- |
| Google Search Console | Truy vấn, trang, lượt hiển thị, click, vị trí trung bình | File xuất từ giao diện GSC (Queries.csv, Pages.csv); hoặc bảng truy vấn–trang qua `seo-google` của claude-seo | Nghiên cứu từ khóa, kế hoạch, audit nội dung |
| Bảng truy vấn–trang (query + page) | Truy vấn nào đang có nhiều trang cùng hiển thị | CSV có cột query, page, clicks, impressions (từ API GSC, Looker Studio hoặc `seo-google`) | Phát hiện trùng chủ đề: lệnh `data:gsc-overlap` |
| Google Analytics 4 | Lượt xem, thời gian đọc, chuyển đổi theo trang | File xuất hoặc `seo-google` | Audit nội dung, ưu tiên kế hoạch |
| Google Keyword Planner | Khoảng volume, gợi ý từ khóa | File CSV người dùng xuất | Nghiên cứu từ khóa, kế hoạch |
| Google Trends | Xu hướng theo thời gian, theo vùng | Ảnh chụp hoặc CSV | Lịch đăng, nghiên cứu từ khóa |
| DataForSEO | Volume, độ khó, SERP, backlink | Qua `seo-dataforseo` của claude-seo (dịch vụ trả phí của người dùng) | Nghiên cứu từ khóa, kế hoạch, off-page |
| Ahrefs, Semrush, Moz… | Từ khóa, backlink, đối thủ | File xuất người dùng có quyền dùng | Như trên |
| Backlink miễn phí (Common Crawl, Bing Webmaster) | Referring domain cơ bản | Qua `seo-backlinks` của claude-seo | Off-page |

## Phát hiện trùng chủ đề từ Search Console

Có bản clone repo `seo-tool-autonomie`:

```bash
npm run data:gsc-overlap -- <query-page.csv> [--min-impressions 10]
```

File cần các cột truy vấn, trang, click, lượt hiển thị (tên cột tiếng Anh hoặc tiếng Việt của GSC đều được). Kết quả liệt kê truy vấn có từ hai trang trở lên cùng hiển thị, kèm tỷ lệ hiển thị từng trang. Đây là **ứng viên** trùng chủ đề; cần đọc nội dung các trang trước khi kết luận và trước khi đề xuất gộp.

Không có công cụ: lọc bảng theo truy vấn, đếm số trang khác nhau cho mỗi truy vấn, làm tương tự bằng bảng tính.

## Quy tắc

- Không bịa, không ước lượng thành số cụ thể khi không có nguồn. Có thể nói "chưa có số liệu" hoặc dùng khoảng của nguồn (ví dụ Keyword Planner cho khoảng 1K–10K).
- Ghi rõ thị trường và ngôn ngữ của số liệu; số liệu toàn cầu không thay số liệu Việt Nam.
- Dữ liệu xuất từ tài khoản người dùng là dữ liệu riêng: để trong thư mục làm việc của người dùng, không đưa vào repo công cụ, không gửi cho dịch vụ khác nếu người dùng chưa đồng ý.
- Không ghi API key hay token vào file kết quả; ghi lại kết quả lấy về thành `data-snapshot`.
