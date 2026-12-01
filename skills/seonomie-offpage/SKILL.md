---
name: seonomie-offpage
description: >-
  Lên kế hoạch off-page và backlink cho website tiếng Việt xoay quanh nội dung:
  chọn bài đáng được trỏ link, nhóm nơi có thể đặt link (báo, blog cùng ngành,
  đối tác, cộng đồng, danh bạ địa phương), kênh lan tỏa, mẫu thư tiếp cận bằng
  tiếng Việt và bảng theo dõi; phân tích số liệu backlink chuyển sang claude-seo.
  Dùng khi hỏi kế hoạch backlink, off-page, PR nội dung, hoặc cách quảng bá bài.
user-invocable: true
argument-hint: "<domain | content-plan> [đối thủ]"
license: MIT
metadata:
  version: "0.4.0"
  category: seo
---

# Kế hoạch off-page và backlink

Kết quả là `offpage-plan` (mẫu ở `references/artifacts.md`). Skill này lập kế hoạch **làm gì, ở đâu, bằng nội dung nào**. Phân tích hồ sơ backlink bằng số liệu (referring domain, anchor, link độc, khoảng trống so đối thủ) do `seo-backlinks` của bộ `claude-seo` làm: xem `references/claude-seo.md`.

## Đầu vào — dùng cái nào có

| Có gì | Làm thế nào |
| --- | --- |
| Chỉ chủ đề hoặc lĩnh vực (mức 0) | Kế hoạch theo loại nơi đặt link và loại nội dung đáng chia sẻ; chưa có danh sách cụ thể |
| Domain công khai (mức 1) | Đọc website để chọn bài đáng được trỏ link; tìm nơi đặt link cụ thể bằng tìm kiếm công khai |
| `content-plan` | Lấy pillar và bài trọng tâm làm đích link |
| Đối thủ | So nơi đối thủ được nhắc tới (tìm kiếm công khai, hoặc số liệu từ `seo-backlinks`) |
| `data-snapshot` backlink (từ claude-seo hoặc file Ahrefs/Semrush/Moz) | Dựa vào số liệu thật để chọn khoảng trống và ưu tiên |
| Doanh nghiệp có địa điểm | Thêm mục local; Google Business Profile và trích dẫn địa phương chi tiết dùng `seo-local` của claude-seo |

Nguồn dữ liệu: `references/data-sources.md`. Không có số liệu thì không nêu số referring domain, DR/DA hay lượng traffic.

## Nội dung kế hoạch

1. **Đích link**: 3–10 trang đáng được trỏ link (pillar, hướng dẫn chuyên sâu, dữ liệu/bảng tự tổng hợp, công cụ, ảnh gốc). Trang nào còn yếu thì đề xuất nâng cấp trước qua `seonomie-content-audit`.
2. **Tài sản mới đáng chia sẻ** (nếu cần): bảng số liệu, bản đồ, checklist, nghiên cứu nhỏ, bộ ảnh có quyền dùng.
3. **Nơi đặt link theo nhóm**: báo và trang tin, blog cùng ngành, đối tác và nhà cung cấp, hội nhóm và diễn đàn (đóng góp thật, không spam), trang trích dẫn, danh bạ uy tín, sự kiện, phỏng vấn. Mỗi nhóm ghi tiêu chí chọn và cách tiếp cận.
4. **Lan tỏa nội dung**: mạng xã hội, bản tin email, cộng đồng; lịch theo `content-plan`.
5. **Mẫu thư tiếp cận** bằng tiếng Việt: ngắn, nêu giá trị cho bên nhận, cá nhân hóa; không hứa đổi link hay trả tiền.
6. **Bảng theo dõi**: nơi, người liên hệ, ngày gửi, trạng thái, URL link, loại link (`follow`, `nofollow`, `sponsored`, `ugc`), ngày kiểm lại.
7. **Rủi ro cần tránh**: mua bán link không gắn `rel="sponsored"`, mạng blog vệ tinh (PBN), trao đổi link hàng loạt, spam bình luận và hội nhóm, anchor khớp chính xác dồn dập. Nêu rõ nếu người dùng đề xuất cách thuộc nhóm này.
8. **Việc cần số liệu**: liệt kê câu hỏi để chạy `seo-backlinks` (hồ sơ link hiện tại, link độc, khoảng trống đối thủ) và ghi kết quả thành `data-snapshot`.

Dừng ở kế hoạch. Skill không tự gửi thư, đăng bài hay tạo tài khoản thay người dùng.
