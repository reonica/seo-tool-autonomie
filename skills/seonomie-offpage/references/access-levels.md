<!-- Sinh tự động từ shared/references/access-levels.md. Sửa bản gốc rồi chạy: npm run skills:sync -->

# Mức truy cập và kênh đăng bài

Người dùng SeoNomie không nhất thiết là chủ website. Xác định mức truy cập trước khi hứa một thao tác; không có quyền ở mức nào thì làm đủ phần của mức thấp hơn và nói rõ phần còn lại người dùng tự làm.

| Mức | Người dùng có | Làm được | Không làm |
| --- | --- | --- | --- |
| 0 | Từ khóa, ý tưởng, nội dung dán vào | Nghiên cứu, lên kế hoạch, brief, viết, tự kiểm bản thảo | Khẳng định bài đã có trên website, internal link thật |
| 1 | URL công khai của website | Đọc trang, sitemap, danh mục bài; audit nội dung và on-page; đề xuất internal link thật | Đọc nháp, lưu bài |
| 2 | Tài khoản CMS hoặc bridge đã bật | Inventory đầy đủ (kể cả nháp), lưu nháp, tải ảnh | Xuất bản qua bridge |
| 3 | Chủ website (hosting, quyền admin) | Cài bridge, cấu hình, xuất bản trong CMS | — |

Cách xác định: hỏi một lần nếu chưa rõ, hoặc đọc `site-profile`. Thử truy cập thật trước khi dùng mức 1–2 (mở URL, gọi `capabilities`). Thất bại thì hạ mức và báo.

## Kênh đăng bài

| Kênh | Mức cần | Kết quả |
| --- | --- | --- |
| `export` | 0 | Gói file: `content.html` (chỉ thân bài), `metadata.md` (title, excerpt, SEO, tag, tác giả, chuyên mục), ảnh và hướng dẫn dán vào CMS |
| `cms-ui` | 2 | Người dùng hoặc agent có trình duyệt dán gói vào trình soạn thảo CMS, lưu nháp |
| `cms-bridge` | 2 (đã có bridge) / 3 (để cài) | Lưu nháp và ảnh qua API; không xuất bản |

Xuất bản luôn do người có quyền thực hiện trong CMS, sau khi duyệt.

## Ngoài phạm vi SeoNomie

Technical SEO (tốc độ, Core Web Vitals, sitemap, schema, hreflang) và phân tích số liệu backlink: dùng bộ skill `claude-seo` (https://github.com/reonica/claude-seo), xem `claude-seo.md`. SeoNomie tập trung vào nội dung tiếng Việt: kế hoạch, nghiên cứu, viết, audit nội dung, đưa bài lên CMS và kế hoạch off-page xoay quanh nội dung.
