---
name: seonomie-presentation
description: >-
  Kiểm một bài hiển thị đúng trên website so với một bài mẫu: desktop và mobile,
  breadcrumb, chuyên mục, tác giả, mục lục, tag, bài liên quan, ảnh và bảng rộng
  100%, typography, link và nút; ghi evidence và kết luận đạt/chưa đạt. Dùng sau
  khi lưu nháp hoặc đăng bài, khi bài mới trông khác bài cũ, hoặc trước khi xin
  duyệt xuất bản. Chỉ cần URL công khai hoặc URL xem trước.
user-invocable: true
argument-hint: "<URL bài cần kiểm> [URL bài mẫu]"
license: MIT
metadata:
  version: "0.3.0"
  category: qa
---

# Kiểm hiển thị toàn trang

HTTP 200 hay bài đạt kiểm cấu trúc không thay được bước này. Kết quả ghi thành `page-check` (mẫu ở `references/artifacts.md`).

## Đầu vào — dùng cái nào có

| Có gì | Làm thế nào |
| --- | --- |
| URL bài cần kiểm | Bắt buộc (bài đã đăng hoặc link xem trước) |
| URL bài mẫu | Nếu không có, chọn một bài đã đăng cùng loại trên website và báo người dùng |
| Trình duyệt điều khiển được | Kiểm thật ở hai chiều rộng và bấm thử |
| Không có trình duyệt | Đọc HTML/CSS, liệt kê điểm cần người dùng tự xem, ghi "chưa kiểm hiển thị thật" |

## 1. Học bài mẫu

Ghi các thành phần bài mẫu có: breadcrumb, link chuyên mục, title/chapeau, tác giả và trang tác giả, mục lục/sidebar, tag, bài liên quan, góp ý, nút copy link, header/footer, ảnh, bảng. Ghi font, cỡ chữ, độ đậm, giãn dòng của title, chapeau, thân bài, heading. Bài nhập cũ và bài tạo mới có thể dùng hai cách hiển thị khác nhau: nếu có cả hai, so cả hai.

## 2. So bài cần kiểm

1. Mở ở desktop (≥1.024 px) và mobile (≤480 px), ghi chiều rộng thật.
2. Đối chiếu từng thành phần và typography với bài mẫu. Ảnh và bảng rộng 100%, không tràn ngang; cuộn tới ảnh tải chậm để xác nhận ảnh hiện.
3. Bấm link chuyên mục, tác giả, tag và xem trang đích; bấm mục lục, xem heading có bị header che không; bấm copy và xem kết quả. Chỉ thấy thông báo thì không ghi đã xác nhận clipboard. Không gửi form góp ý thật.
4. Ghi từng mục: đạt / lỗi / chưa kiểm, kèm mô tả.

Thành phần chỉ được coi là "không cần" khi website không có hoặc người dùng đã quyết định bỏ.

## 3. Kết luận

- Còn lỗi hoặc mục chưa kiểm → chưa đạt, chưa xin duyệt xuất bản.
- Lỗi do khung trang của website (thiếu thành phần ở mọi bài mới) thì sửa nội dung bài không giải quyết được: báo người dùng, cần người có quyền sửa giao diện.

Có bản clone repo `seo-tool-autonomie` thì có thể ghi evidence theo định dạng của công cụ và chạy `npm run audit:presentation -- <policy.json> <evidence.json>`; công cụ chỉ kiểm dữ liệu evidence, không tự mở trình duyệt.

Sau khi xuất bản, kiểm lại bản công khai một lần nữa.
