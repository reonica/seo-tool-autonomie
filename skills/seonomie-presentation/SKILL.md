---
name: seonomie-presentation
description: >-
  Học cấu trúc giao diện website trước khi đưa bài lên CMS và kiểm bản render
  trên desktop/mobile so với một bài chuẩn: breadcrumb, chuyên mục, tác giả,
  mục lục, tag, bài liên quan, góp ý, copy link, ảnh và bảng 100%, typography;
  ghi evidence và chạy audit:presentation. Dùng trước lần ghi CMS đầu tiên của
  một website và trước khi xin duyệt xuất bản.
user-invocable: true
argument-hint: "<URL bài chuẩn> <URL nháp/preview>"
license: MIT
metadata:
  version: "0.2.0"
  category: qa
---

# Kiểm trình bày toàn trang

Hướng dẫn đầy đủ: `docs/WEBSITE-PRESENTATION-WORKFLOW.md`. HTTP 200 hay bài đạt `audit:content` không thay được bước này.

## 1. Lập hợp đồng cho website

Chọn một bài đã xuất bản đúng chuẩn. Đọc HTML, CSS, JavaScript và renderer của nó; nếu có, so cả bài nhập cũ và bài tạo mới vì hai đường render có thể khác nhau. Ghi trong private workspace: origin, URL mẫu, hash template/CSS, breakpoint, component và trường CMS tương ứng, hành vi sanitizer, quy tắc ảnh/link. Renderer đổi thì học lại.

Component cần có trên bài blog: breadcrumb, link chuyên mục, title/chapeau, byline và hồ sơ tác giả, mục lục/sidebar, tag, bài liên quan, góp ý, copy link, header/footer, media. Chỉ bỏ khi website không có hoặc người dùng đã chốt.

## 2. Chuẩn bị đúng nơi nhận

- Body editor của CMS: `content.html` chỉ chứa thân bài và ảnh/caption; title, excerpt, tác giả, chuyên mục, tag, cover, SEO là trường riêng.
- Không dán cả `html/head/body`, menu, script, form vào body editor.

## 3. Kiểm bản render

1. Lưu nháp, đọc lại record. Render bằng renderer thật; preview tĩnh tắt script phải ghi rõ giới hạn.
2. So với bài chuẩn ở desktop (≥1.024 px) và mobile (≤480 px), ghi chiều rộng thật: font, cỡ, weight, line-height, sidebar, breadcrumb, mục lục, tag, tác giả, bài liên quan, góp ý, copy, ảnh và bảng rộng 100%, không tràn ngang. Cuộn tới ảnh lazy để xác nhận tải.
3. Bấm link chuyên mục/tác giả/tag và đọc trang đích; bấm mục lục, kiểm heading không bị header che; bấm copy và quan sát kết quả. Chỉ thấy toast thì không ghi đã xác minh clipboard. Không gửi form góp ý thật.
4. Ghi evidence rồi chạy:

```bash
npm run audit:presentation -- <policy.json> <evidence.json>
```

Định dạng policy/evidence: `core-engine/src/editorial/presentation.ts`. Trường thiếu hoặc chưa kiểm sẽ chặn pass. Công cụ chỉ kiểm dữ liệu evidence; nó không tự mở trình duyệt và không cấp quyền xuất bản.

## 4. Sau khi xuất bản

Đọc lại trang công khai, archive và ảnh với cùng artifact. Lỗi thì giữ receipt và bản khôi phục rồi sửa; không đánh dấu hoàn tất chỉ vì trang trả 200.
