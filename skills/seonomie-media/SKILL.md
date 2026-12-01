---
name: seonomie-media
description: >-
  Chọn, đặt tên và ghi nguồn ảnh cho bài viết: tối đa 3 ảnh (1 thumbnail 16:9 +
  2 ảnh thân bài), tên file/alt/caption tối đa 8 từ, kiểm quyền dùng ảnh, chọn
  lưu bản sao hay dùng URL ngoài, và kiểm ảnh sau khi lưu CMS. Dùng khi cần tìm
  ảnh cho bài, viết alt/caption, kiểm giấy phép ảnh hoặc rà ảnh của một bài.
user-invocable: true
argument-hint: "<draft | chủ đề bài | danh sách ảnh>"
license: MIT
metadata:
  version: "0.3.0"
  category: content
---

# Ảnh cho bài viết

Chuẩn số ảnh, kích thước, tên/alt/caption: mục 5 của `references/editorial-standard.md`. Kết quả ghi thành `media-manifest` (mẫu ở `references/artifacts.md`).

## Đầu vào — dùng cái nào có

| Có gì | Làm thế nào |
| --- | --- |
| Chủ đề hoặc từ khóa | Đề xuất 3 ảnh: nội dung ảnh, vai trò, từ khóa tìm, nguồn gợi ý |
| `draft` | Đọc vị trí `![…](anh-n)` và ngữ cảnh từng đoạn để chọn ảnh khớp |
| Ảnh người dùng đưa (file/URL) | Kiểm nguồn, quyền, khung hình; viết tên/alt/caption |
| Thư viện ảnh người dùng cấp quyền | Tìm ở đó trước. Chưa tìm thì ghi `NOT_SEARCHED`, không ghi "không có ảnh" |
| Bài đã đăng (URL) | Rà ảnh hiện có theo chuẩn, đề xuất sửa |

## Quy tắc

- **Quyền dùng ảnh**: ghi tác giả, giấy phép, trang nguồn cho từng ảnh. Tải được không có nghĩa là được dùng. Không rõ quyền thì báo, không tự dùng.
- Không scrape Pinterest, không đọc database ứng dụng ảnh. Link chia sẻ tạm thời chỉ để tải ảnh về, không đặt thẳng vào bài.
- **Tên, alt, caption**: mỗi mục tối đa 8 từ, đúng chủ thể ảnh. Tên file ASCII nối bằng dấu gạch; alt có dấu, văn bản thuần.
- **Nguồn**: caption là tên ngắn, link tới trang nguồn ảnh; link này tính vào giới hạn outbound của bài. Không tạo trang credit riêng; không đặt một dòng credit đứng riêng ở đầu thân bài.
- **Chế độ phân phối** cho từng ảnh:
  - `managed-copy`: giữ bản gốc, tạo bản dùng cho bài (WebP khi website hỗ trợ), tải lên website.
  - `external-reference`: dùng URL file ảnh đã kiểm (HTTPS, đúng là ảnh, hiển thị được trên trang đích).
- Thư viện ảnh và hồ sơ quyền ảnh thuộc người dùng, không lưu vào repo công cụ.

## Sau khi lưu lên CMS (khi có mức truy cập 2)

1. Ghi URL server thật, tên gốc, hash. CMS đổi tên file thì ghi rõ.
2. Mở lại bài đã lưu: số ảnh, URL, alt, caption, link nguồn, thumbnail 16:9, ảnh thân bài rộng 100%.
3. Chưa kiểm hiển thị thì chưa kết luận ảnh đã xong. Không xuất bản để thử.

Không có quyền CMS: bàn giao `media-manifest` cùng file ảnh để người dùng tự tải lên.
