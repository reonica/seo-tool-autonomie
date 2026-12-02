# SeoNomie trên OpenAI — đóng gói và kiểm chứng

Ngày kiểm: 02/12/2026. Phạm vi đã kiểm: Codex CLI local, parser/skill discovery của Codex app-server, gói skill và công cụ offline. Chưa kiểm ChatGPT web/mobile, Blogger đang đăng nhập hoặc mô hình tự chọn skill trong một chat mới.

## Một bộ skill, nhiều nền tảng

- `skills/` là nguồn chung cho cả Claude và OpenAI. Không tạo một bộ skill OpenAI khác.
- `.claude-plugin/plugin.json` và `.claude-plugin/marketplace.json` giữ nguyên.
- `plugin.json` ở gốc là manifest portable cho OpenAI, cùng tên/phiên bản với manifest Claude.
- `.agents/plugins/marketplace.json` là catalog OpenAI cho bản clone sạch. Nguồn plugin là gốc repo.
- `.agents/skills/seonomie` tiếp tục là lối vào khi mở repo bằng Codex mà chưa cài plugin.
- Chọn skill theo yêu cầu. Nghiên cứu dừng ở nghiên cứu; audit dừng ở báo cáo; không gọi cả 10 skill cho mọi việc. Luồng trọn gói chỉ dùng khi người dùng giao trọn quy trình và vẫn giữ các điểm duyệt.

## Cài local từ working tree

Không đăng ký trực tiếp working tree có dữ liệu riêng làm nguồn plugin. Trong lần kiểm này, trình cài local sao chép cả thư mục, kể cả các file không được Git theo dõi. `.gitignore` không phải bộ lọc của trình cài local. Các bản sao thừa của lần thử đã được dọn khỏi cache; dữ liệu gốc không bị xóa.

Từ gốc repo:

```bash
npm run plugin:pack
codex plugin marketplace add ./dist/openai-plugin-marketplace
codex plugin add seonomie@reonica-seonomie
codex plugin list --marketplace reonica-seonomie --json
```

Gói sinh ở `dist/openai-plugin-marketplace/`, chỉ chứa catalog và plugin có `plugin.json`, `LICENSE`, `skills/`. Không chứa CLI/core engine, node_modules, Git, profile, database hay credential. Script chỉ nhận tài nguyên Markdown hiện có của skill; thêm loại tài nguyên khác cần rà lại allowlist trước.

Nếu marketplace cùng tên đã trỏ nơi khác, kiểm bằng `codex plugin marketplace list`, rồi đổi đúng nguồn:

```bash
codex plugin marketplace remove reonica-seonomie
codex plugin marketplace add ./dist/openai-plugin-marketplace
codex plugin add seonomie@reonica-seonomie
```

Sau khi sửa skill, chạy lại `npm run plugin:pack` và `codex plugin add seonomie@reonica-seonomie`; mở phiên mới. Trong bản CLI đã kiểm, chạy lại `plugin add` làm mới được nội dung cache dù phiên bản vẫn là 0.5.0. Không sửa trực tiếp cache để phát triển.

Codex hiển thị skill kèm namespace, ví dụ `seonomie:seonomie-keyword-research`. Dùng tên thật trong danh sách skill của host. Cài local không tự xuất bản lên Plugins Directory, không tự đồng bộ gói lên ChatGPT web/mobile. Chỉ dùng lệnh cài từ GitHub cho phiên bản mới sau khi các file này được commit/push.

## Kết quả cài và discovery

1. Bản ban đầu chỉ có manifest Claude: `plugin marketplace add` và `plugin add` thành công, phiên bản 0.5.0.
2. Codex app-server `skills/list` tại thư mục ngoài repo nhận đủ 10 skill thuộc `seonomie@reonica-seonomie`, tất cả `enabled: true`, không có lỗi liên quan SeoNomie. Việc kiểm ngoài repo phân biệt plugin đã cài với entry point `.agents/skills` trong repo.
3. Bản portable tạo bằng `plugin:pack`: cài lại thành công; gọi `skills/list` lần nữa vẫn nhận đủ 10 skill, không lỗi. Cache cuối chỉ có `LICENSE`, `plugin.json`, `skills`.
4. Nội dung skill/references trong gói được so byte với nguồn; kiểm tra gói nằm trong bộ test repo. Không sửa hai file cấu hình Claude. Chưa chạy Claude Code để xác minh hành vi trên Claude.

## Kiểm tình huống chọn skill

Đây là rà và thực hiện mẫu thủ công bởi agent hiện tại theo nội dung skill, không phải đánh giá độc lập một mô hình mới tự chọn skill sau cài. Chưa kết luận tỷ lệ tự kích hoạt/routing trong chat thực tế.

### Chỉ nghiên cứu từ khóa và check trùng

Đầu vào thử: từ khóa `yêu cầu viết bài`; dữ liệu tổng hợp trên example.com, hai trang `/giao-viec/` và `/brief/`. Phạm vi chỉ nghiên cứu, chưa yêu cầu viết.

Skill phù hợp: `seonomie-keyword-research`. Đối chiếu dữ liệu được cung cấp: intent hướng dẫn cách bàn giao công việc; hai tiêu đề có thể trùng phạm vi nhưng cần đọc nội dung. Không kết luận cannibalization chỉ từ tiêu đề. Không chạy media, publish hay off-page.

Chạy `scripts/gsc-overlap.mjs` trên CSV tổng hợp 3 dòng: tìm đúng 1 truy vấn có hai URL, tổng 140 impressions và 4 clicks. Đây là số liệu fixture, không phải số đo website thật; CLI gắn nhãn nguồn theo định dạng GSC nhưng file thử do agent tạo. Đầu ra vẫn ghi đây là ứng viên trùng chủ đề, cần đọc trang trước khi quyết định gộp.

### Chỉ audit HTML

Đầu vào mẫu: `<title>Bài mẫu</title><meta name="robots" content="noindex"><h1>Bài mẫu</h1><h3>Phần nội dung</h3><img src="a.jpg">`.

Dùng `seonomie-onpage-audit`: ghi nhận `noindex`, thiếu meta description, nhảy cấp H1 → H3, ảnh thiếu alt; canonical và kích thước ảnh chưa đủ bằng chứng; HTTP/link/rendering chưa kiểm vì chỉ có đoạn HTML. Nếu đây là nháp cố ý noindex, cần xác nhận trước khi coi đó là lỗi. Dừng ở báo cáo, không tự viết lại hoặc mở CMS.

### Viết từ brief đã chốt

Dùng `seonomie-content-write`, với bài thử `Giao yêu cầu viết bài rõ ràng cho SeoNomie`, tác giả thử nghiệm, chuẩn rút gọn chỉ dành cho fixture: tối thiểu 150 đơn vị từ, mật độ mục tiêu mỗi nhóm 1%. Không thay đổi preset mặc định của sản phẩm (1.500 từ, 0,5%).

Tạo bản nháp mẫu, giữ một H1, H2 La Mã, kết luận trước FAQ, internal link thuộc miền example.com và không gọi media/publish/off-page. Chạy `audit-content.mjs`: `STRUCTURAL_PASS`, 201 đơn vị từ, 1 H1, 4 H2, 1 H3, 1 internal link trong FAQ, 0 outbound; từ khóa chính 2 lần và từ khóa phụ 2 lần, mỗi nhóm khoảng 0,995%. Không có finding cấu trúc. Kết quả không chứng minh chất lượng văn, độ đúng thông tin, link đang hoạt động hoặc đã xuất bản.

## Blogger và công cụ ngoài

`seonomie-publish` dùng `cms-ui` với Blogger khi phiên thực sự có công cụ điều khiển trình duyệt, người dùng đã đăng nhập và có quyền sửa blog. Không cần bridge/MCP chỉ để thao tác giao diện. Plugin không tự cung cấp browser hay phiên đăng nhập. Chưa kiểm Blogger live trong đợt này.

Các lệnh audit và CLI cần repo đã build; gói skill không mang theo runtime. Không có runtime thì tự kiểm theo tài liệu, không giả vờ đã chạy công cụ. Các lệnh cài claude-seo chỉ áp dụng trong Claude Code; trên OpenAI dùng skill/công cụ thực sự có hoặc dữ liệu xuất được cung cấp.

## Kiểm tra phát triển

`npm ci --ignore-scripts` đã chạy. Snapshot riêng của phần OpenAI chuẩn bị commit đạt `npm test`: 45/45 pass. Working tree local có thêm test đóng gói claude.ai từ trước đạt 46/46; phần claude.ai đó được giữ ngoài commit OpenAI. `npm run check:source` và kiểm đồng bộ references: pass.

Validator Python của host không chạy được vì thiếu PyYAML (`ModuleNotFoundError: yaml`); không báo đã pass validator đó. Kiểm frontmatter/references của repo và parser thật của Codex đều đã chạy. Parser thật chấp nhận các khóa frontmatter đang dùng cho Claude; không xóa chúng khỏi nguồn chung chỉ để làm vừa validator của host.

Tài liệu đối chiếu: [Package your plugin](https://developers.openai.com/plugins/build/plugins), [Plugins](https://learn.chatgpt.com/docs/plugins).
