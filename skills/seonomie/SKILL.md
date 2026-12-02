---
name: seonomie
description: >-
  Lối vào của bộ SeoNomie cho nội dung SEO tiếng Việt. Hỏi người dùng muốn làm
  gì rồi chọn skill phù hợp (kế hoạch nội dung, nghiên cứu từ khóa, viết bài,
  audit on-page/nội dung, off-page, ảnh, đưa bài lên CMS, kiểm trang), hoặc chạy trọn quy
  trình từ một từ khóa với ba điểm duyệt. Dùng
  khi người dùng mới chưa biết bắt đầu từ đâu, giao một từ khóa và muốn làm từ
  đầu đến cuối, hoặc hỏi bộ SeoNomie làm được gì.
user-invocable: true
argument-hint: "[từ khóa hoặc việc muốn làm]"
license: MIT
metadata:
  version: "0.3.0"
  category: seo
---

# SeoNomie — dẫn đường và điều phối

Tài liệu đi kèm trong thư mục `references/` của skill này:
- `skill-map.md`: skill nào làm việc gì, đầu vào tối thiểu, đầu ra.
- `access-levels.md`: mức truy cập 0–3 và kênh đăng bài.
- `artifacts.md`: mẫu file kết quả dùng chung.
- `editorial-standard.md`: chuẩn biên tập mặc định.
- `data-sources.md`: nguồn số liệu và cách đưa vào.
- `claude-seo.md`: khi nào chuyển sang bộ claude-seo.

Cả bộ là tập khả năng để chọn theo dự án, không phải danh sách bắt buộc chạy đủ. Chỉ đọc và dùng skill/tài liệu cần cho yêu cầu hiện tại; chỉ áp quy trình trọn gói khi người dùng giao trọn quy trình. Trong plugin, host có thể thêm namespace vào tên skill (ví dụ `seonomie:seonomie-content-write`); tìm skill tương ứng trong danh sách thực tế.

## 1. Hiểu người dùng cần gì

Nếu người dùng chưa nói rõ, hỏi **một câu**: muốn lên kế hoạch nội dung, nghiên cứu từ khóa, viết bài mới, rà on-page một trang, audit chất lượng bài cũ, lên kế hoạch off-page/backlink, chuẩn bị ảnh, đưa bài lên website, kiểm bài trên website, hay làm trọn từ một từ khóa? Kèm một dòng giải thích cho từng lựa chọn, lấy từ `skill-map.md`.

- Một việc cụ thể → chuyển sang đúng skill đó, nói rõ tên skill để lần sau người dùng gọi thẳng. Chạy xong skill đó thì **dừng**, chỉ gợi ý bước tiếp theo.
- Off-page, backlink → `seonomie-offpage` lập kế hoạch; phân tích số liệu backlink, technical SEO, Search Console → bộ `claude-seo` (`references/claude-seo.md`).
- Có số liệu (Search Console, Keyword Planner, file xuất) → đưa vào skill cần dùng theo `references/data-sources.md`.
- Trọn quy trình → mục 3.

Skill con chưa được cài thì làm theo tóm tắt trong `skill-map.md` và chuẩn trong `editorial-standard.md`, đồng thời báo người dùng cài thêm skill đó.

## 2. Hồ sơ website

Nếu có website, tìm `site-profile` người dùng đưa; chưa có thì hỏi gọn: domain, tác giả hiển thị, mức truy cập, kênh đăng bài. Không có website vẫn làm được ở mức 0. Không hỏi lại chuẩn biên tập: dùng mặc định, chỉ đổi khi người dùng yêu cầu và ghi vào hồ sơ.

## 3. Trọn quy trình từ một từ khóa

| Bước | Skill | Dừng chờ duyệt |
| --- | --- | --- |
| 1. Nghiên cứu, phương án | `seonomie-keyword-research` | **Duyệt chiến lược** |
| 2. Brief và viết | `seonomie-content-write` | |
| 3. Ảnh | `seonomie-media` | **Duyệt nội dung và ảnh** |
| 4. Gói đăng bài, lưu nháp | `seonomie-publish` | |
| 5. Kiểm trang | `seonomie-presentation` | **Duyệt xuất bản** |

- Không bỏ điểm duyệt vì người dùng nói "cứ làm". Mỗi lần dừng, đưa đúng file kết quả kèm version.
- Sửa sau khi duyệt: tăng version, nêu phần bị ảnh hưởng, xin duyệt lại phần đó.
- Xuất bản do người có quyền thực hiện trong CMS. Bộ này không tự xuất bản.
- Bước nào không làm được ở mức truy cập hiện tại (ví dụ lưu nháp khi chỉ ở mức 0): tạo gói `export` và hướng dẫn người dùng tự làm, rồi tiếp tục.

## 4. Báo cáo cuối

Liệt kê các file kết quả, version, trạng thái (nháp, đã duyệt, đã xuất bản), số liệu tự kiểm và phần chưa kiểm. Chưa xuất bản thì ghi là nháp.

## 5. Công cụ dòng lệnh (không bắt buộc)

Nếu có bản clone repo `seo-tool-autonomie` (`npm ci --ignore-scripts && npm run build`): `npm run audit:content` kiểm bài, `npm run audit:presentation` kiểm evidence trang, `npm run cms:cloud` gọi bridge, `npm run cli -- doctor` báo khả năng hiện có. Không có thì các skill tự kiểm bằng tay theo hướng dẫn của từng skill.
