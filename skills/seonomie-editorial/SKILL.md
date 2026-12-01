---
name: seonomie-editorial
description: >-
  Viết và biên tập bài SEO tiếng Việt theo chuẩn SeoNomie: tối thiểu 1.500 từ,
  H2 số La Mã/H3 số/H4 chữ, kết luận trước FAQ, mật độ từ khóa 0,5% + 0,5%,
  excerpt dưới 30 từ, tối đa 5 tag, internal link trong câu, tối đa 3 outbound;
  kiểm bằng audit:content. Dùng khi lập brief, viết, sửa hoặc kiểm một bài.
user-invocable: true
argument-hint: "<bài.md> [policy.json]"
license: MIT
metadata:
  version: "0.2.0"
  category: content
---

# Biên tập bài tiếng Việt

Chỉ viết sau khi chiến lược đã được duyệt (skill `seonomie-keyword-review`). Quy ước đầy đủ: `docs/CONTENT-EDITORIAL-STANDARDS.md`.

## Cấu trúc

- Tối thiểu 1.500 đơn vị từ hiển thị (tách theo khoảng trắng; bỏ URL, markup, alt, credit, metadata).
- Một H1. H2 đánh số La Mã (I, II…), H3 số tự nhiên trong từng H2, H4 chữ a, b, c trong từng H3. Không dùng H5/H6, không nhảy cấp.
- Kết luận đứng trước FAQ. FAQ có ít nhất một câu trả lời chứa internal link qua anchor.
- Title và heading giữ định dạng website: không tự bôi đậm từ khóa. Bôi đậm trong thân bài khi hợp lý.
- Title cho người đọc hình dung phạm vi bài. Khi người dùng chốt title, đồng bộ H1, title CMS, SEO title và metadata.

## Từ khóa và link

- Chốt một từ khóa chính và danh sách phụ trước khi viết. Mật độ mục tiêu: chính 0,5%, tổng phụ 0,5%. Báo số lần, mật độ thực và mức lệch; không nhồi từ và không dùng alt/metadata để bù.
- Internal link lấy từ inventory thật, đọc trang đích, đặt trong câu bằng anchor tự nhiên. Không bịa URL cho bài chưa tồn tại.
- Tối đa 3 outbound link, **tính cả link nguồn ảnh**. Nguồn nghiên cứu đầy đủ giữ trong evidence ledger. Không tạo trang credit riêng để lách giới hạn.
- Tối đa 5 tag, chọn từ inventory đúng ngữ cảnh; tag mới đề xuất riêng.

## Câu chữ

- Viết tự nhiên, đủ ý; dẫn nguồn gần nhận định cần kiểm chứng. Không kéo dài để đủ số từ.
- Địa danh xưa: nói rõ nay thuộc khu vực nào, kiểm nguồn khi địa giới đã đổi.
- Nếu có skill câu chữ tiếng Việt riêng của người dùng thì dùng thêm; bộ này không đóng gói skill cá nhân.
- Excerpt dưới 30 từ, tách riêng với meta description và đoạn mở đầu. Xác nhận tác giả hiển thị.

## Kiểm bằng công cụ

```bash
npm run audit:content -- <bài.md> <editorial-policy.json>
```

Policy mẫu: `config/examples/editorial-policy.json`. Kết quả: `STRUCTURAL_PASS` (exit 0), `REVIEW_REQUIRED` (exit 2, cần xem tay), `FAIL` (exit 1). Preflight chỉ kiểm cấu trúc; không chứng minh nội dung đúng, câu chữ tự nhiên hay ảnh hợp lệ.

Báo cáo phân biệt rõ: bản nháp đã tự kiểm, bản người dùng đã duyệt, bản đã xuất bản.
