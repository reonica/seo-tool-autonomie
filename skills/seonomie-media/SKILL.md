---
name: seonomie-media
description: >-
  Chọn, chuẩn bị và ghi nguồn ảnh cho bài SEO: tối đa 3 ảnh (1 thumbnail 16:9 +
  2 ảnh thân bài), tên file/alt/caption tối đa 8 từ, link nguồn gắn trên caption,
  managed-copy hay external-reference, hồ sơ quyền ảnh riêng. Dùng khi tìm ảnh,
  đặt tên/alt/caption, quyết định nơi lưu ảnh hoặc kiểm ảnh sau khi lưu CMS.
user-invocable: true
argument-hint: "<bài hoặc danh sách ảnh>"
license: MIT
metadata:
  version: "0.2.0"
  category: content
---

# Ảnh cho bài viết

Hướng dẫn đầy đủ: `docs/MEDIA-STORAGE.md` (mục 4.1 là bước kiểm bắt buộc). Thư viện ảnh và hồ sơ quyền thuộc người dùng, nằm ngoài repo công cụ.

## Chọn ảnh

- Tối đa 3 ảnh: 1 thumbnail, 2 ảnh thân bài.
- Ưu tiên thư viện của người dùng khi đã được cấp quyền. Chưa tìm ở đâu thì ghi `NOT_SEARCHED`, không ghi "không có ảnh".
- Kiểm quyền dùng của từng ảnh. Tải được không có nghĩa là được dùng; ảnh dùng chéo dự án cần giấy phép cho phép.
- Không tự scrape Pinterest, không đọc database Photos. Link chia sẻ tạm thời chỉ dùng để nhập ảnh, không đặt thẳng vào bài.

## Kích thước và hiển thị

- Thumbnail khung 16:9. 1.440 × 810 chỉ là tham khảo; không phóng ảnh nhỏ cho đủ pixel.
- Ảnh thân bài rộng 100% cột, cao tự nhiên, không cắt.
- Chọn cho từng ảnh một trong hai chế độ:
  - `managed-copy`: nhập vào thư viện, giữ bản gốc, tạo bản dùng cho bài (WebP khi đích hỗ trợ), tải lên hosting/CMS.
  - `external-reference`: giữ URL file ảnh đã kiểm (HTTPS, đúng là ảnh, tải được từ trang đích, CSP), lưu nguồn riêng.

## Tên, alt, caption

- Tên file, alt và caption: mỗi mục tối đa **8 từ**, đúng chủ thể và bối cảnh. Tên file ASCII nối bằng dấu gạch, không tính đuôi. Alt có dấu, văn bản thuần.
- Caption là tên ngắn, gắn link trực tiếp tới trang nguồn ảnh. Link này tính vào giới hạn 3 outbound của bài.
- Không tạo trang credit riêng. Tác giả, giấy phép, lịch sử xử lý giữ trong hồ sơ asset (`asset.json`) và metadata phù hợp.
- Không đặt một ảnh credit đứng riêng ở đầu thân bài; nếu cần, gắn link nguồn lên một cụm từ đúng ngữ cảnh trong đoạn văn.

## Trước và sau khi lưu CMS

1. Trước upload: cho người dùng xem thư mục thư viện, tối đa 3 asset, đích tải lên và việc ghi đè nếu có.
2. Sau upload: ghi URL server thật, tên gốc, hash. CMS đổi tên file thì ghi rõ khác biệt.
3. Mở lại record đã lưu: số ảnh, URL, alt, caption, link nguồn, thumbnail 16:9, ảnh thân bài 100%. Sanitizer có thể bỏ class/style.
4. Chưa kiểm render thì chưa kết luận ảnh đã xong. Không xuất bản để thử.
