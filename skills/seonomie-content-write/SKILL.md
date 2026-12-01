---
name: seonomie-content-write
description: >-
  Lập brief và viết bài SEO tiếng Việt theo chuẩn SeoNomie (mặc định 1.500 từ,
  H2 La Mã/H3 số/H4 chữ, kết luận trước FAQ, mật độ từ khóa 0,5% + 0,5%, excerpt
  dưới 30 từ, tối đa 3 outbound), rồi tự kiểm và báo số liệu. Dùng khi cần viết
  bài mới từ một từ khóa, từ brief có sẵn hoặc từ báo cáo nghiên cứu, hoặc khi
  muốn viết lại theo chuẩn. Chuẩn chỉnh được theo yêu cầu từng website.
user-invocable: true
argument-hint: "<từ khóa | brief | keyword-report> [domain]"
license: MIT
metadata:
  version: "0.3.0"
  category: content
---

# Brief và viết bài

Chuẩn áp dụng: `references/editorial-standard.md`. Dùng mặc định, không hỏi lại từng mục. Người dùng yêu cầu khác thì đổi đúng mục đó, ghi vào `site-profile` (mẫu ở `references/artifacts.md`) để lần sau dùng lại.

## Đầu vào — dùng cái nào có

| Có gì | Làm thế nào |
| --- | --- |
| Chỉ từ khóa | Tự xác định intent ngắn gọn, chốt từ khóa phụ, lập brief, **cho người dùng xem brief** rồi mới viết |
| `keyword-report` đã duyệt | Lấy phương án, intent, bản đồ ngữ nghĩa làm brief |
| Brief của người dùng | Dùng nguyên, chỉ bổ sung phần thiếu (từ khóa phụ, dàn ý) và nói rõ phần đã thêm |
| Domain / inventory | Chọn internal link thật; không có thì để chỗ trống đánh dấu `[link nội bộ: chủ đề]` |
| `site-profile` | Áp phần chuẩn đã đổi, tác giả, ngôn ngữ |

## 1. Brief (`content-brief`)

Từ khóa chính, từ khóa phụ (không lồng nhau), người đọc, mục tiêu, dàn ý H2–H4 có đánh số, ý chính từng phần, nguồn cần dùng, internal link dự kiến, số ảnh dự kiến. Khi người dùng chỉ đưa từ khóa, dừng ở đây để họ xem brief, trừ khi họ đã nói viết luôn.

## 2. Viết (`draft`)

- Theo dàn ý và chuẩn trong `editorial-standard.md`: độ dài, heading, kết luận trước FAQ, link trong câu, tối đa 3 outbound kể cả link nguồn ảnh.
- Kèm metadata: title, excerpt dưới 30 từ, SEO title, SEO description, tối đa 5 tag (ưu tiên tag website đã có), tác giả (hỏi nếu chưa biết; không lấy tên đăng nhập CMS).
- Vị trí ảnh đánh dấu `![alt tạm](anh-1)` để skill `seonomie-media` điền sau; chưa có skill đó thì tự đề xuất theo mục 5 của chuẩn.
- Câu chữ tự nhiên, dẫn nguồn gần nhận định cần kiểm chứng. Nếu người dùng có skill câu chữ tiếng Việt riêng, dùng thêm.

## 3. Tự kiểm

Có bản clone repo `seo-tool-autonomie` thì chạy:

```bash
npm run audit:content -- <bài.md> <policy.json>
```

`policy.json` chỉ cần `domain`, `primaryKeyword`, `secondaryKeywords`; các giới hạn khác lấy từ chuẩn mặc định trừ khi ghi đè. Kết quả `STRUCTURAL_PASS` / `REVIEW_REQUIRED` / `FAIL`.

Không có công cụ thì kiểm tay theo mục 7 của `editorial-standard.md` và ghi "tự kiểm, chưa chạy công cụ".

Báo cáo cuối bài: số từ, số heading theo cấp, số lần và mật độ từng nhóm từ khóa kèm mức lệch, số outbound, số từ của excerpt. Ghi rõ đây là bản nháp đã tự kiểm, chưa phải bản người dùng duyệt.

## Bước tiếp theo (gợi ý, không tự chạy)

Ảnh → `seonomie-media`. Đưa lên website → `seonomie-publish`.
