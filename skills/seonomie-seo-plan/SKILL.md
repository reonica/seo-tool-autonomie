---
name: seonomie-seo-plan
description: >-
  Lên kế hoạch nội dung SEO tiếng Việt cho một website hoặc một chủ đề: mục
  tiêu, pillar và cluster, danh sách bài cần viết mới/cập nhật/gộp, thứ tự ưu
  tiên, lịch đăng và sơ đồ internal link. Dùng khi cần lộ trình nội dung cho
  vài tuần đến vài tháng, khi muốn xây cụm chủ đề, hoặc khi hỏi "website nên
  viết gì tiếp". Chạy được chỉ với chủ đề và mục tiêu, không cần quyền website.
user-invocable: true
argument-hint: "<chủ đề | domain> [mục tiêu] [thời gian]"
license: MIT
metadata:
  version: "0.3.0"
  category: seo
---

# Kế hoạch nội dung SEO

Kết quả là `content-plan` (mẫu ở `references/artifacts.md`): một kế hoạch để người dùng duyệt, không phải cam kết thứ hạng. Phạm vi là **nội dung**. Kế hoạch technical SEO, backlink, off-page thuộc bộ `claude-seo`; nếu người dùng cần, ghi một mục "ngoài phạm vi" và gợi ý skill bên đó.

## Đầu vào — dùng cái nào có

| Có gì | Làm thế nào |
| --- | --- |
| Chủ đề + mục tiêu (mức 0) | Dựng bản đồ chủ đề từ intent và câu hỏi người đọc; phần "bài đã có" ghi là chưa kiểm |
| + domain công khai (mức 1) | Đọc sitemap/danh mục để lập danh sách bài đã có và chủ đề website đang mạnh |
| + inventory CMS (mức 2) | Thêm nháp và bài hẹn giờ để tránh trùng |
| + `keyword-report` | Dùng làm hạt nhân cho cluster tương ứng |
| + `content-audit` | Đưa các bài cần cập nhật/gộp vào kế hoạch |
| + Search Console / analytics | Ưu tiên theo dữ liệu thật (trang có hiển thị nhưng ít click, truy vấn chưa có trang phù hợp) |
| + `site-profile` | Ngôn ngữ, người đọc, năng lực viết (số bài/tuần) |

Mức truy cập: `references/access-levels.md`. Nguồn dữ liệu: `references/data-sources.md`. Gom cụm theo SERP (`seo-cluster`) hoặc kế hoạch kỹ thuật/kiến trúc site (`seo-plan`) thuộc claude-seo: `references/claude-seo.md`. Thiếu mục tiêu hoặc năng lực viết thì hỏi một lần; người dùng không trả lời thì giả định hợp lý và ghi rõ giả định.

## Quy trình

1. **Mục tiêu và giới hạn**: người đọc, mục đích (lượt đọc, chuyển đổi, uy tín chủ đề), số bài viết được mỗi tuần, thời gian kế hoạch.
2. **Bản đồ chủ đề**: chủ đề lớn → pillar → các nhánh có intent riêng. Mỗi intent một trang chủ sở hữu. Không sinh hàng loạt URL chỉ để phủ từ khóa.
3. **Đối chiếu bài đã có** (khi có mức 1+): mỗi nhánh đã có bài chưa, bài nào nên cập nhật hay gộp thay vì viết mới.
4. **Danh sách bài**: mỗi dòng gồm từ khóa chính, intent, loại (mới / cập nhật / gộp), vai trò (pillar / vệ tinh / độc lập), bài liên kết tới và từ, độ ưu tiên, lý do.
5. **Ưu tiên**: dựa trên lợi ích người đọc, mức sẵn có của nguồn, bài cũ cần sửa gấp (sai thông tin, trùng), và dữ liệu thật nếu có. **Không bịa volume hay độ khó**; không có số liệu thì ghi tiêu chí định tính đã dùng.
6. **Lịch**: xếp theo năng lực viết; pillar trước hoặc cùng lúc với vệ tinh đầu tiên để internal link có đích thật.
7. **Sơ đồ internal link**: pillar ↔ vệ tinh, vệ tinh ↔ vệ tinh cùng nhánh; chỉ dùng URL có thật hoặc đánh dấu "chờ bài".
8. **Câu hỏi chờ quyết định**: có xây cluster nào không, bài cũ nào được sửa, thứ tự.

Kết thúc bằng kế hoạch và **dừng** để người dùng duyệt. Duyệt kế hoạch không có nghĩa là được sửa bài cũ, đổi URL hay xuất bản.

## Dùng kế hoạch

Mỗi dòng "mới" đi tiếp qua `seonomie-keyword-research` (nếu cần rà kỹ) rồi `seonomie-content-write`; mỗi dòng "cập nhật/gộp" qua `seonomie-content-audit`. Khi dữ liệu mới làm đổi kế hoạch (bài mới xuất hiện, đổi URL), tăng version và xin duyệt lại phần bị ảnh hưởng.
