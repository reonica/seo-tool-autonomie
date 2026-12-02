---
name: seonomie-publish
description: >-
  Đưa bài viết lên website theo quyền người dùng có: xuất gói file (HTML thân
  bài + metadata + ảnh) để tự dán vào CMS, lưu nháp qua giao diện CMS, hoặc lưu
  nháp và ảnh qua SeoNomie CMS bridge. Gồm cả cài và nghiệm thu bridge cho chủ
  website. Không tự xuất bản. Dùng khi đã có bài và muốn đưa lên website, khi
  cần gói bàn giao cho người quản trị, hoặc khi nối website vào SeoNomie.
user-invocable: true
argument-hint: "<draft | bài.md> [export|cms-ui|cms-bridge]"
license: MIT
metadata:
  version: "0.3.0"
  category: integration
---

# Đưa bài lên website

Mức truy cập và kênh: `references/access-levels.md`. Kết quả ghi thành `publish-package` (mẫu ở `references/artifacts.md`). Xuất bản luôn do người có quyền thực hiện trong CMS sau khi duyệt.

## Đầu vào — dùng cái nào có

| Có gì | Làm thế nào |
| --- | --- |
| `draft` của SeoNomie | Lấy bài và metadata có sẵn |
| Bài Markdown/HTML người dùng viết | Tách thân bài và metadata; hỏi phần thiếu (title, excerpt, tác giả, chuyên mục, tag) |
| `media-manifest` | Gắn ảnh, alt, caption, nguồn |
| `site-profile` | Lấy kênh đăng bài mặc định |

Chọn kênh theo quyền thật của người dùng; không rõ thì dùng `export`.

## Kênh `export` (mức 0)

Tạo thư mục gói:
- `content.html`: chỉ thân bài và ảnh/caption, không có `html/head/body`, menu, script, form.
- `metadata.md`: title, slug, excerpt, SEO title/description, tác giả, chuyên mục, tag, ảnh đại diện + alt.
- `images/`: file ảnh `managed-copy` (nếu có) và danh sách URL ảnh `external-reference`.
- `HUONG-DAN.md`: các bước dán vào CMS, lưu nháp, đọc lại, rồi kiểm bằng `seonomie-presentation`.

## Kênh `cms-ui` (mức 2, có trình duyệt)

Blogger có thể dùng trực tiếp kênh này nếu phiên hiện tại có công cụ điều khiển trình duyệt và người dùng đã đăng nhập, có quyền sửa blog. Không yêu cầu cài bridge hoặc MCP chỉ để lưu nháp qua giao diện. Việc cài plugin không tự cấp công cụ trình duyệt, phiên đăng nhập hay quyền CMS.

Mở trình soạn thảo CMS bằng phiên đăng nhập của người dùng (agent không nhập mật khẩu), dán thân bài vào ô nội dung và từng trường metadata vào đúng ô, lưu **nháp**. Mở lại bài đã lưu: CMS có thể bỏ class/style hoặc đổi tên ảnh, ghi các khác biệt.

## Kênh `cms-bridge` (mức 2 khi bridge đã bật)

Dùng API của bridge: `capabilities`, `inventory`, `get`, `save-draft`, `upload`, `operation`, `checkpoint`, `checkpoint-save`. Bridge chỉ lưu nháp, tải ảnh và checkpoint; không xuất bản, không xóa, không sửa bài đã đăng.

- Token nằm trong file credential riêng hoặc biến môi trường; không in, không đặt vào URL, tham số lệnh, chat hay Git.
- Ghi bị timeout hoặc báo `CMS_WRITE_AMBIGUOUS`: gọi `operation` với cùng operationId **trước** khi thử lại.
- `VERSION_CONFLICT`: đọc lại bài rồi mới sửa.

Có bản clone repo `seo-tool-autonomie`: `npm run cms:cloud -- <config.json> <lệnh> [input.json]`.

Chưa có bridge và người dùng là chủ website (mức 3) muốn cài: làm theo `references/cms-bridge-setup.md`. Bridge chỉ hợp với CMS có giao diện lưu trữ tương thích; CMS khác (WordPress…) dùng `export` hoặc `cms-ui`.

## Sau khi lưu

Ghi receipt: kênh, ID bài, version, URL xem trước, URL ảnh, khác biệt so với gói. Gợi ý kiểm hiển thị bằng `seonomie-presentation` trước khi người dùng xuất bản.
