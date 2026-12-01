---
name: seonomie
description: >-
  Điều phối một order nội dung SEO tiếng Việt của SeoNomie từ một từ khóa:
  inventory website, duyệt chiến lược, viết, chọn ảnh, lưu nháp CMS, kiểm trang
  và duyệt xuất bản. Dùng khi người dùng giao từ khóa/bài mới cho một website đã
  có profile, hỏi trạng thái job, hoặc cần chạy demo/doctor/backup của công cụ.
user-invocable: true
argument-hint: "<từ khóa> [--site <profile>]"
license: MIT
metadata:
  version: "0.2.0"
  category: seo
---

# SeoNomie — điều phối order

Skill này là lối vào. Nó giữ thứ tự bước và ba điểm duyệt; phần chuyên môn nằm ở các skill con. Khi một skill con chưa được cài, đọc tài liệu tương ứng trong `docs/` của repo `seo-tool-autonomie`.

## Trước khi nhận order

1. Xác định website/profile, ngôn ngữ, tác giả hiển thị và kênh đưa bài lên (CMS bridge, CMS UI hay file bàn giao). Không lấy tên đăng nhập CMS làm tác giả.
2. Kiểm khả năng thật: trong bản clone repo chạy `npm ci --ignore-scripts && npm run build`, rồi `npm run cli -- doctor`. Với CMS bridge, gọi `capabilities` (xem skill `seonomie-cms-bridge`). Báo đúng phần chưa có, không suy ra từ tài liệu.
3. Không có runner tự nghiên cứu/viết/xuất bản. Agent làm từng bước với người dùng; `COMPLETED` của demo chỉ là fixture.

## Chuỗi bước và ba điểm duyệt

| Bước | Skill | Kết quả |
| --- | --- | --- |
| 1. Inventory + rà từ khóa | `seonomie-keyword-review` | Báo cáo intent, bài đã có, overlap, phương án cluster |
| **Duyệt 1 — chiến lược** | — | Người dùng chọn phương án; ghi version/hash của báo cáo |
| 2. Brief, viết, biên tập | `seonomie-editorial` | Bài ≥1.500 từ, đạt `audit:content` |
| 3. Chọn và chuẩn bị ảnh | `seonomie-media` | Tối đa 3 ảnh, tên/alt/caption ≤8 từ, hồ sơ nguồn |
| **Duyệt 2 — nội dung và ảnh** | — | Duyệt đúng bản preview, title/SEO, tag, ảnh |
| 4. Lưu nháp CMS | `seonomie-cms-bridge` | Record draft + media, đọc lại sau lưu |
| 5. Kiểm trang render | `seonomie-presentation` | Desktop/mobile, component, `audit:presentation` |
| **Duyệt 3 — xuất bản** | — | Chủ website xuất bản trong CMS; bridge không có quyền publish |

Không bỏ điểm duyệt vì người dùng nói "chủ động". Sửa nội dung, ảnh hoặc phạm vi sau khi duyệt thì nêu rõ phần bị ảnh hưởng và xin duyệt lại phần đó. Mỗi lần dừng, lưu checkpoint và báo job/version/hash để tiếp tục được.

## Lệnh M1 của công cụ

Chạy ở thư mục gốc repo. Workspace runtime đặt ngoài source (`--workspace` hoặc `SEONOMIE_WORKSPACE`); không commit profile, database hay credential.

- Onboarding: `npm run cli -- init` (terminal tương tác) hoặc truyền flag/`--profile`.
- Job demo: `order --site <id> --keyword <text> --demo`, rồi `run`, `status`, `resume`. Sau lỗi, chẩn đoán mã lỗi trước `resume --retry`.
- Duyệt fixture: `approve --action review-demo` chỉ dùng cho demo, không bao giờ là duyệt production.
- Sao lưu: `backup`, `restore --backup <file> --workspace <thư-mục-mới>`, `export`. Backup chứa dữ liệu riêng.

## Báo cáo cuối order

Liệt kê CMS ID/version, URL, trạng thái (draft hay đã xuất bản), số liệu kiểm (số từ, mật độ, link, ảnh) và phần chưa kiểm. Chưa xuất bản thì ghi là draft. Không báo hoàn tất chỉ vì HTTP 200 hoặc preflight đạt.
