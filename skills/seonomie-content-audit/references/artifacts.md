<!-- Sinh tự động từ shared/references/artifacts.md. Sửa bản gốc rồi chạy: npm run skills:sync -->

# File kết quả dùng chung giữa các skill

Các skill SeoNomie trao đổi với nhau qua file kết quả, không gọi thẳng nhau. Mỗi file là Markdown có phần đầu YAML để người đọc được và agent khác đọc được. Người dùng có thể tự viết một file theo mẫu này rồi đưa vào skill sau, hoặc lấy file từ skill trước đem làm tiếp bằng tay.

Phần đầu chung:

```yaml
---
artifact: <loại>            # keyword-report | content-plan | content-brief | draft | media-manifest | publish-package | page-check | onpage-audit | content-audit | offpage-plan | data-snapshot | site-profile
version: 1                  # tăng khi sửa
site: example.com           # bỏ trống nếu chưa có website
keyword: <từ khóa chính>
status: draft               # draft | approved | superseded
created: 2026-12-01
source: seonomie-keyword-research   # skill hoặc "manual"
---
```

`status: approved` chỉ ghi khi người dùng đã duyệt đúng version đó. Sửa sau khi duyệt thì tăng version và trả về `draft`.

## Các loại

| Loại | Skill tạo | Nội dung chính | Skill dùng tiếp |
| --- | --- | --- | --- |
| `site-profile` | Bất kỳ, khi người dùng nêu thông tin website | Domain, ngôn ngữ, tác giả, mức truy cập, kênh đăng bài, phần chuẩn biên tập đã đổi | Mọi skill |
| `keyword-report` | `seonomie-keyword-research` | Intent, câu hỏi, bài đã có, overlap, bản đồ ngữ nghĩa, phương án, quyết định chờ người dùng | `content-plan`, `content-brief` |
| `content-brief` | `seonomie-content-write` (bước 1) | Từ khóa chính/phụ, người đọc, dàn ý H2–H4, ý chính, nguồn, internal link dự kiến | `draft` |
| `draft` | `seonomie-content-write` | Bài Markdown đầy đủ + title, excerpt, SEO title/description, tag, tác giả, báo cáo tự kiểm | `media`, `publish`, `page-check` |
| `media-manifest` | `seonomie-media` | Mỗi ảnh: vai trò, file hoặc URL, tên/alt/caption, nguồn, giấy phép, chế độ phân phối | `publish` |
| `publish-package` | `seonomie-publish` | `content.html`, metadata, danh sách ảnh, kênh đăng, receipt sau khi lưu | `page-check` |
| `page-check` | `seonomie-presentation` | Evidence desktop/mobile, component, lỗi, kết luận | Người dùng duyệt xuất bản |
| `content-plan` | `seonomie-seo-plan` | Mục tiêu, pillar/cluster, danh sách bài (mới/cập nhật/gộp), ưu tiên, lịch, sơ đồ internal link | `keyword-research`, `content-write`, `content-audit` |
| `onpage-audit` | `seonomie-onpage-audit` | Kết quả từng hạng mục on-page của một URL, mức ưu tiên, cách sửa | `content-write`, `publish` |
| `content-audit` | `seonomie-content-audit` | Chấm nội dung một bài hoặc danh sách bài, quyết định giữ/cập nhật/gộp/viết lại/bỏ, kế hoạch sửa | `content-write`, `content-plan` |
| `offpage-plan` | `seonomie-offpage` | Tài sản đáng được trỏ link, nhóm nơi đặt link, kênh lan tỏa, mẫu tiếp cận, bảng theo dõi | Người dùng thực hiện |
| `data-snapshot` | Bất kỳ skill khi nhận số liệu (file người dùng, claude-seo) | Nguồn, khoảng thời gian, ngày lấy, phạm vi, bảng số liệu hoặc đường dẫn file | Mọi skill cần số liệu |

## site-profile

```yaml
---
artifact: site-profile
version: 1
site: example.com
---
language: vi-VN
author: <tên tác giả hiển thị>
access: 1                     # 0–3, xem access-levels.md
delivery: export              # export | cms-ui | cms-bridge
editorial:                    # chỉ ghi mục khác chuẩn mặc định
  minimumWordUnits: 1000
notes: >-
  Yêu cầu riêng ghi bằng lời.
```

Không ghi mật khẩu, token hay cookie vào bất kỳ file kết quả nào.

## Thiếu file đầu vào

Skill nào cũng phải chạy được khi người dùng chỉ đưa thông tin bằng lời. Khi đó skill tự dựng phần cần thiết, ghi `source: manual` cho phần người dùng cung cấp và nêu rõ phần còn thiếu (ví dụ "chưa có inventory website, internal link chưa kiểm").
