<!-- Sinh tự động từ shared/references/claude-seo.md. Sửa bản gốc rồi chạy: npm run skills:sync -->

# Phối hợp với bộ claude-seo

SeoNomie lo nội dung tiếng Việt: kế hoạch nội dung, nghiên cứu từ khóa, viết, audit nội dung và on-page, ảnh, đưa bài lên CMS, và kế hoạch off-page xoay quanh nội dung. Phần cần dữ liệu đo đạc hoặc kỹ thuật sâu do bộ `claude-seo` làm.

Chỉ trong Claude Code, cài một lần bằng các lệnh dưới đây:

```text
/plugin marketplace add reonica/claude-seo
/plugin install claude-seo@agricidaniel-claude-seo
```

Trong ChatGPT/Codex, không chạy các lệnh cài dành riêng cho Claude Code ở trên. Chỉ dùng skill/công cụ tương ứng khi thực sự có trong phiên; có thể nhận file xuất hoặc dùng kết nối dữ liệu tương đương đã được cấp quyền. Không tự cài thêm bộ claude-seo chỉ để hoàn thành một việc độc lập của SeoNomie.

Kiểm đã cài hay chưa bằng cách xem skill `seo-backlinks`, `seo-google`… có trong danh sách skill hiện có không. Chưa cài thì nói với người dùng phần nào cần `claude-seo`, chỉ đưa lệnh cài nếu người dùng đang dùng Claude Code; ở môi trường khác đề xuất nguồn/file dữ liệu phù hợp, rồi làm tiếp phần định tính của SeoNomie; **không giả vờ đã có số liệu**.

## Khi nào chuyển sang claude-seo

| Cần | Skill claude-seo | SeoNomie đưa sang | SeoNomie nhận về và dùng ở |
| --- | --- | --- | --- |
| Hồ sơ backlink, referring domain, anchor, link độc, khoảng trống so đối thủ | `seo-backlinks` | Domain, đối thủ, danh sách bài/pillar từ `content-plan` | `seonomie-offpage` |
| Search Console (truy vấn, trang, index), GA4, PageSpeed, CrUX | `seo-google` | Domain, khoảng thời gian, URL cần xem | `seonomie-keyword-research`, `seonomie-seo-plan`, `seonomie-content-audit` |
| Volume, độ khó, SERP trực tiếp, dữ liệu backlink trả phí | `seo-dataforseo` (cần extension DataForSEO) | Danh sách từ khóa, vị trí, ngôn ngữ `vi` | `seonomie-keyword-research`, `seonomie-seo-plan` |
| Gom cụm từ khóa theo độ trùng SERP | `seo-cluster` | Danh sách từ khóa từ `keyword-report` | `seonomie-seo-plan` |
| Technical SEO: crawl, index, tốc độ, rendering | `seo-technical` | Domain hoặc URL | Ghi vào mục "ngoài phạm vi" của báo cáo SeoNomie |
| Schema JSON-LD chi tiết | `seo-schema` | URL hoặc loại nội dung | `seonomie-onpage-audit`, `seonomie-publish` |
| Local SEO, Google Business Profile | `seo-local` | Tên doanh nghiệp, địa điểm | `seonomie-offpage` |
| Kế hoạch SEO tổng thể (kiến trúc site, kỹ thuật, cạnh tranh) | `seo-plan` | Mục tiêu, `content-plan` | `seonomie-seo-plan` lo riêng phần nội dung |
| Rà nội dung kiểu E-E-A-T, cụm từ máy viết | `seo-content` | Bài viết | `seonomie-content-audit` (lớp kiểm thêm) |

## Cách nhận kết quả về

1. Ghi kết quả claude-seo thành `data-snapshot` (mẫu ở `artifacts.md`): skill nguồn, ngày chạy, phạm vi, file hoặc bảng số liệu.
2. Skill SeoNomie trích đúng số liệu cần, ghi nguồn và ngày ngay cạnh con số.
3. Số liệu không áp được cho tiếng Việt hoặc thị trường Việt Nam (ví dụ volume theo quốc gia khác) thì ghi rõ giới hạn, không dùng như số liệu Việt Nam.

## Ranh giới

- Hai bộ không ghi đè file kết quả của nhau; SeoNomie chỉ đọc kết quả claude-seo.
- Không gửi credential, token hay dữ liệu riêng của website giữa hai bộ qua file kết quả.
- Khuyến nghị kỹ thuật từ claude-seo (sửa server, chuyển hướng, noindex) cần người có quyền thực hiện; SeoNomie chỉ chép lại vào phần "việc cần chủ website làm".
