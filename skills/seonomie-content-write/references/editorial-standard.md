<!-- Sinh tự động từ shared/references/editorial-standard.md. Sửa bản gốc rồi chạy: npm run skills:sync -->

# Chuẩn biên tập mặc định của SeoNomie

Đây là chuẩn áp dụng khi người dùng chưa yêu cầu khác. Không hỏi lại từng mục trước khi làm. Khi người dùng muốn đổi, chỉ đổi đúng mục họ nêu, ghi vào hồ sơ website (`site-profile`, xem `artifacts.md`) và áp dụng cho các lần sau của website đó. Mục nào hồ sơ không ghi thì dùng chuẩn này.

## 1. Độ dài và cấu trúc

| Mục | Mặc định |
| --- | --- |
| Độ dài tối thiểu | 1.500 đơn vị từ hiển thị (tách theo khoảng trắng; không tính URL, markup, alt, credit, metadata) |
| H1 | Đúng một |
| H2 | Đánh số La Mã: I, II, III… |
| H3 | Số tự nhiên trong từng H2: 1, 2, 3… |
| H4 | Chữ cái trong từng H3: a, b, c… |
| Cấp sâu nhất | H4; không nhảy cấp |
| Kết luận | Đứng trước FAQ |
| FAQ | Có; ít nhất một câu trả lời chứa internal link qua anchor |
| Bôi đậm | Được dùng trong thân bài; không tự bôi đậm trong title và heading |

## 2. Từ khóa

| Mục | Mặc định |
| --- | --- |
| Từ khóa chính | Một cụm, chốt trước khi viết |
| Từ khóa phụ | Danh sách riêng, không lồng nhau với từ khóa chính |
| Mật độ từ khóa chính | 0,5% |
| Mật độ tổng từ khóa phụ | 0,5% |
| Công thức | số lần xuất hiện cụm ÷ tổng đơn vị từ × 100; không phân biệt hoa thường, giữ dấu |
| Phân bổ | Chapeau, heading, thân bài, bảng nếu có, kết luận, FAQ, alt khi phù hợp với ảnh |

Báo số lần, mật độ thực và mức lệch. Không nhồi từ, không dùng alt hay metadata để bù mật độ. Mật độ là yêu cầu biên tập, không phải cam kết thứ hạng.

## 3. Link

| Mục | Mặc định |
| --- | --- |
| Internal link | Lấy từ bài thật của website; đặt trong câu bằng anchor tự nhiên; không bịa URL |
| Outbound link | Tối đa 3 mỗi bài, **tính cả link nguồn ảnh** |
| Nguồn nghiên cứu | Ghi đầy đủ trong evidence ledger, không cần đặt hết vào bài |
| Trang credit riêng | Không tạo |

## 4. Metadata và phân loại

| Mục | Mặc định |
| --- | --- |
| Excerpt (mô tả ngắn) | Dưới 30 từ, viết riêng, không chép đoạn mở đầu |
| Title | Cho người đọc hình dung phạm vi bài; đồng bộ H1, title CMS, SEO title khi đã chốt |
| Tác giả | Người dùng xác nhận; không lấy tên đăng nhập CMS |
| Tag | Tối đa 5, chọn từ tag đã có của website; tag mới đề xuất riêng |

## 5. Ảnh

| Mục | Mặc định |
| --- | --- |
| Số ảnh | Tối đa 3: 1 thumbnail + 2 ảnh thân bài |
| Thumbnail | Khung 16:9; 1.440 × 810 chỉ là tham khảo, không phóng ảnh nhỏ |
| Ảnh thân bài | Rộng 100% cột nội dung, cao tự nhiên, không cắt |
| Bảng | Rộng 100%, không ép chiều rộng pixel |
| Tên file, alt, caption | Mỗi mục tối đa 8 từ; tên file ASCII nối bằng dấu gạch; alt có dấu, văn bản thuần |
| Nguồn ảnh | Link trên caption ngắn, tính vào giới hạn outbound |

## 6. Câu chữ

- Viết tự nhiên, đủ ý, nối trọn mạch; không kéo dài để đủ số từ.
- Dẫn nguồn gần nhận định cần kiểm chứng.
- Địa danh xưa: nói rõ nay thuộc khu vực nào.
- Chuẩn hóa Unicode NFC trước khi bàn giao.

## 7. Tự kiểm khi không có công cụ

Khi không chạy được `audit:content`, tự kiểm và ghi kết quả vào báo cáo:

1. Đếm đơn vị từ của phần hiển thị.
2. Liệt kê heading theo cấp và đánh số; xác nhận không nhảy cấp.
3. Đếm số lần từng cụm từ khóa, tính mật độ theo công thức ở mục 2.
4. Đếm outbound link (kể cả link nguồn ảnh) và internal link trong FAQ.
5. Đếm từ của excerpt, tên file, alt, caption.

Ghi rõ "tự kiểm, chưa chạy công cụ" trong báo cáo.

## 8. Đổi chuẩn theo yêu cầu

Ví dụ người dùng nói "website của tôi chỉ cần 1.000 từ, H2 không đánh số". Ghi vào `site-profile`:

```yaml
editorial:
  minimumWordUnits: 1000
  headingNumbering: none
```

Các khóa dùng được: `minimumWordUnits`, `headingNumbering` (`roman-arabic-alpha` | `none`), `maxHeadingLevel`, `faqRequired`, `primaryDensityPercent`, `secondaryDensityPercent`, `maxOutboundLinks`, `excerptMaxWords`, `maxTags`, `maxImages`, `imageTextMaxWords`. Mục khác thì ghi bằng lời trong `notes` của hồ sơ.
