---
name: seonomie-onpage-audit
description: >-
  Rà on-page SEO của một trang tiếng Việt: title, meta description, URL, H1 và
  cấu trúc heading, vị trí và mật độ từ khóa, internal/outbound link, ảnh
  (alt, tên file, kích thước), canonical, noindex, dữ liệu có cấu trúc cơ bản,
  độ dễ đọc; trả danh sách lỗi theo mức ưu tiên kèm cách sửa. Dùng khi hỏi
  "trang này tối ưu on-page chưa", trước khi đăng hoặc khi bài giảm hạng.
user-invocable: true
argument-hint: "<URL | HTML | bài.md> [từ khóa chính]"
license: MIT
metadata:
  version: "0.3.0"
  category: seo
---

# Rà on-page một trang

Kết quả là `onpage-audit` (mẫu ở `references/artifacts.md`). Ngưỡng biên tập lấy từ `references/editorial-standard.md` hoặc `site-profile` nếu website đã đổi chuẩn. Skill này xem **các yếu tố trên trang**; chất lượng và giá trị nội dung thuộc `seonomie-content-audit`. Tốc độ, Core Web Vitals, crawl, schema chuyên sâu thuộc bộ `claude-seo`: `seo-technical`, `seo-schema`, `seo-google` (xem `references/claude-seo.md`).

## Đầu vào — dùng cái nào có

| Có gì | Làm thế nào |
| --- | --- |
| URL công khai (mức 1) | Tải HTML đã render; đọc thẻ head và nội dung chính |
| HTML hoặc Markdown dán vào (mức 0) | Rà phần có được; mục cần trang thật (canonical, noindex, link hỏng) ghi "chưa kiểm" |
| Từ khóa chính/phụ | Dùng để kiểm vị trí và mật độ; không có thì suy từ title/H1 và nói rõ là suy luận |
| URL bài mẫu của website | So cách website trình bày để không đề xuất trái phong cách |
| `site-profile` | Áp chuẩn đã đổi của website |

## Hạng mục kiểm

| Hạng mục | Kiểm gì |
| --- | --- |
| Title | Có từ khóa chính, phản ánh phạm vi bài, độ dài hiển thị hợp lý, không trùng title trang khác (khi biết) |
| Meta description | Có, viết riêng, có từ khóa tự nhiên, độ dài hợp lý |
| URL/slug | Ngắn, không dấu, nối gạch, chứa từ khóa chính |
| H1 | Đúng một, khớp chủ đề title |
| Heading | Thứ tự cấp, không nhảy cấp, đánh số theo chuẩn website, heading phản ánh nội dung phần |
| Từ khóa | Có trong đoạn đầu, heading, kết luận; mật độ so với chuẩn; không nhồi |
| Độ dài và cấu trúc | So chuẩn tối thiểu; có kết luận, FAQ nếu chuẩn yêu cầu |
| Internal link | Có, anchor tự nhiên, trỏ đúng trang, không link hỏng (khi kiểm được) |
| Outbound link | Số lượng so chuẩn, nguồn đáng tin, không hỏng |
| Ảnh | Số ảnh, alt có nghĩa, tên file, kích thước hiển thị, ảnh có tải được |
| Chỉ thị index | `canonical` đúng, không vô tình `noindex` |
| Dữ liệu có cấu trúc | Có hay không, loại gì (Article, FAQPage, Breadcrumb); kiểm sâu dùng `claude-seo` |
| Dễ đọc | Đoạn quá dài, câu quá dài, thuật ngữ không giải thích |

Có bản clone repo `seo-tool-autonomie` và có bài dạng Markdown thì chạy thêm `npm run audit:content -- <bài.md> <policy.json>` cho phần cấu trúc.

## Báo cáo

- Mỗi hạng mục: đạt / cần sửa / lỗi / chưa kiểm, kèm bằng chứng (trích đúng thẻ hoặc đoạn).
- Danh sách sửa theo ưu tiên: **cao** (ảnh hưởng index hoặc sai từ khóa chính), **trung bình**, **thấp**; mỗi mục một câu sửa cụ thể, ví dụ title đề xuất.
- Không hứa tăng hạng; không bịa số liệu.

Dừng ở báo cáo. Sửa bài thì gợi ý `seonomie-content-write` (viết lại phần cần sửa) và `seonomie-publish` (đưa bản sửa lên).
