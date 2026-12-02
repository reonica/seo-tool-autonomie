# SeoNomie

Bộ công cụ vận hành nội dung SEO local, ưu tiên thị trường Việt Nam. Tên repository: **seo-tool-autonomie**. Công cụ phục vụ nhiều website qua profile riêng; website Seonomie và repository website của nó là một sản phẩm tách biệt.

**Hiện trạng:** M1 foundation đã triển khai. Có onboarding, SQLite state, job/checkpoint/lease, duyệt fixture, backup/restore, export và demo offline. Chưa có nghiên cứu/viết bài SEO thật, media pipeline hoặc tự đăng qua CMS/hosting. M2–M5 là các bước tiếp theo.

Đã có thêm `npm run audit:content -- <draft.md> <policy.json>` để kiểm cấu trúc bài Markdown theo quy ước rút từ pilot. Đây là preflight độc lập, chưa phải live runner M2/M3. Xem [hợp đồng và kết quả học từ pilot](docs/M2-M3-PILOT-LEARNINGS.md).

Đã xây riêng `cms:cloud` và bridge CMS HTTP cho inventory, draft, media và checkpoint; đã kiểm local và nghiệm thu trên một website production thật (01/12/2026); chưa nối Cloud worker và không có quyền publish. [Cấu hình Cloud và duyệt trên điện thoại](docs/CLOUD-WORKFLOW.md), [hợp đồng/cách cài bridge](docs/connectors/CMS-HTTP.md).

## Cài làm plugin Claude Code

Trong Claude Code, gõ lần lượt:

```text
/plugin marketplace add reonica/seo-tool-autonomie
/plugin install seonomie@reonica-seonomie
```

Plugin gồm 10 skill trong [`skills/`](skills). **Mỗi skill dùng riêng được**, chỉ cần từ khóa hoặc nội dung người dùng đưa; khi cài cả bộ, các skill nối với nhau qua file kết quả chung.

| Skill | Dùng khi | Đầu vào tối thiểu |
| --- | --- | --- |
| [`seonomie`](skills/seonomie/SKILL.md) | Chưa biết bắt đầu từ đâu, hoặc muốn làm trọn từ một từ khóa (ba điểm duyệt) | Việc muốn làm |
| [`seonomie-seo-plan`](skills/seonomie-seo-plan/SKILL.md) | Lên kế hoạch nội dung, lộ trình cluster, lịch đăng, sơ đồ internal link | Chủ đề hoặc domain + mục tiêu |
| [`seonomie-keyword-research`](skills/seonomie-keyword-research/SKILL.md) | Nghiên cứu từ khóa, xem trùng bài nào, có nên xây cluster | Từ khóa |
| [`seonomie-content-write`](skills/seonomie-content-write/SKILL.md) | Lập brief và viết bài theo chuẩn, tự kiểm số liệu | Từ khóa hoặc brief |
| [`seonomie-onpage-audit`](skills/seonomie-onpage-audit/SKILL.md) | Rà on-page một trang: title, meta, heading, từ khóa, link, ảnh, index | URL hoặc HTML |
| [`seonomie-content-audit`](skills/seonomie-content-audit/SKILL.md) | Chấm chất lượng bài có sẵn, quyết định giữ/cập nhật/gộp/viết lại, kế hoạch sửa | URL, bài dán vào hoặc danh sách bài |
| [`seonomie-offpage`](skills/seonomie-offpage/SKILL.md) | Kế hoạch off-page, backlink, lan tỏa nội dung, mẫu thư tiếp cận | Domain hoặc kế hoạch nội dung |
| [`seonomie-media`](skills/seonomie-media/SKILL.md) | Chọn ảnh, tên/alt/caption, nguồn và quyền ảnh | Chủ đề bài |
| [`seonomie-publish`](skills/seonomie-publish/SKILL.md) | Xuất gói file để dán vào CMS, lưu nháp qua CMS hoặc bridge, cài bridge | Bài viết |
| [`seonomie-presentation`](skills/seonomie-presentation/SKILL.md) | Kiểm bài hiển thị đúng trên website so với bài mẫu | URL bài |

Không cần là chủ website: skill tự hạ về mức truy cập người dùng có (từ khóa → URL công khai → tài khoản CMS → hosting) và nói rõ phần người dùng tự làm. Chuẩn biên tập mặc định (1.500 từ, H2 La Mã, mật độ 0,5%…) áp dụng ngay; muốn đổi thì nói với skill, thay đổi được ghi vào hồ sơ website.

**Số liệu và kỹ thuật:** skill chạy được khi không có số liệu (chỉ phân tích định tính, nói rõ). Khi có Search Console, Keyword Planner hay file xuất từ công cụ SEO, skill dùng và ghi nguồn. Phân tích hồ sơ backlink, dữ liệu Search Console qua API, volume/SERP trực tiếp và technical SEO do bộ [`claude-seo`](https://github.com/reonica/claude-seo) làm; mỗi skill có `references/claude-seo.md` nói khi nào chuyển sang. Lệnh `npm run data:gsc-overlap -- <query-page.csv>` liệt kê truy vấn có nhiều trang cùng hiển thị (ứng viên trùng chủ đề).

**Chỉ dùng một skill:** chép thư mục skill đó, ví dụ `skills/seonomie-content-write/`, vào `~/.claude/skills/` (dùng cho mọi dự án) hoặc `.claude/skills/` của một dự án. Mỗi thư mục đã có sẵn `references/` nên chạy được một mình.

**claude.ai (chat trên web và điện thoại):** claude.ai không đọc plugin cài trong Claude Code. Chạy `npm run skills:pack` để tạo một file zip cho mỗi skill trong `dist/claude-ai-skills/`, rồi tải từng file lên mục Skills trong phần cài đặt của claude.ai. Trên claude.ai skill chạy ở mức truy cập 0–1: nghiên cứu, viết, audit, xuất gói file; không lưu nháp vào CMS.

**ChatGPT/Codex:** dùng chung 10 skill trong `skills/`, không phải gọi đủ cả bộ cho mỗi việc. Manifest portable ở `plugin.json`; cấu hình Claude trong `.claude-plugin/` giữ riêng. Mở repo bằng Codex vẫn có lối vào `.agents/skills/seonomie`.

Cài local bằng gói chỉ gồm manifest, skill, references và license (không cài trực tiếp cả working tree có dữ liệu riêng):

```bash
npm run plugin:pack
codex plugin marketplace add ./dist/openai-plugin-marketplace
codex plugin add seonomie@reonica-seonomie
```

Sau khi cài, mở chat/phiên mới và chọn skill SeoNomie trong danh sách thực tế; Codex có thể hiển thị namespace như `seonomie:seonomie-keyword-research`. Khi cập nhật, chạy lại `plugin:pack` và `codex plugin add seonomie@reonica-seonomie` để làm mới bản cài; kiểm phiên bản và nội dung cache, mở phiên mới. Nếu marketplace cùng tên đã đăng ký từ đường dẫn khác, dùng `codex plugin marketplace list` để kiểm và đổi nguồn trước.

Marketplace OpenAI cho bản clone sạch nằm ở `.agents/plugins/marketplace.json`. Chỉ sau khi các file mới được push, người khác mới có thể cài bản GitHub tương ứng. Cài local không tự đưa plugin lên danh mục công khai hoặc ChatGPT web/mobile. Xem [hướng dẫn và kết quả kiểm](docs/OPENAI-PLUGIN.md).

**Blogger:** skill `seonomie-publish` dùng kênh `cms-ui` khi phiên có trình duyệt điều khiển được, người dùng đã đăng nhập và có quyền. Không bắt buộc nối CMS bridge/MCP. Nếu phiên không có công cụ hoặc quyền đó thì xuất gói bàn giao.

**Sửa skill:** tài liệu dùng chung nằm ở `shared/references/`; sửa ở đó rồi chạy `npm run skills:sync` để chép vào từng skill (`npm test` báo lỗi nếu bản chép lệch).

Plugin chỉ chứa hướng dẫn cho agent. Các lệnh `audit:content`, `audit:presentation`, `cms:cloud` và CLI cần bản clone repo đã build (mục dưới); không có thì skill tự kiểm bằng tay. Dữ liệu, credential và thư viện ảnh nằm ngoài repo.

## Chạy thử

Cần Node.js **24.22.1**, npm; không cần credentials production.

```bash
npm ci --ignore-scripts
npm run build
npm run demo
npm run cli -- doctor
```

Demo tạo workspace tạm riêng, đi qua gate `WAITING_APPROVAL`, tự duyệt **fixture cố định** rồi báo `COMPLETED` và `NOT_PUBLISHED`. Dùng `npm run demo -- --pause-for-review` để dừng ở gate. Demo không chứng minh nội dung đạt SEO hoặc đã được xuất bản.

[Hướng dẫn M1 và các lệnh thực tế](docs/installation/M1-QUICKSTART.md).

## Ba lớp

| Lớp | Vai trò hiện tại |
|---|---|
| [Core engine](core-engine/README.md) | Schemas, onboarding, state, checkpoints, leases, approval và operation ledger |
| [Extensions](extensions/README.md) | Offline fixture runner và CMS HTTP draft/media/checkpoint adapter; cloud activation, live orchestration và publisher còn phát triển |
| Private workspace | SQLite chứa profiles/jobs/artifacts và bản backup; runtime ngoài source, không đưa lên Git |

Việt Nam là preset mặc định trong `config/presets/vietnam.json`; mỗi profile chọn market/locale/timezone/voice. Branding hiển thị thuộc preset. Mở rộng thị trường hoặc đổi thương hiệu không yêu cầu viết lại state engine; vẫn cần thêm nguồn, nội dung và tích hợp phù hợp thị trường đó.

## GitHub khác hosting website

Repository này lưu **source công cụ**, không có workflow deploy website. Thư mục chỉ trở thành URL khi được đưa vào web root/build output mà hosting phục vụ. `.gitignore` không chặn web server phục vụ file đã upload.

Tách repo công cụ và repo website giúp quy trình backup/deploy rõ ràng. Không upload toàn repo này vào `public_html`; chỉ xuất artifact website đúng contract khi các adapter về sau đã hỗ trợ. [Giải thích và ví dụ](docs/GIT-VS-WEBSITE-DEPLOYMENT.md).

## Tài liệu và kế hoạch

- [Project handover đầy đủ + user overrides](project_handover.md).
- [Kiến trúc ba lớp và hai chế độ xuất bản](docs/ARCHITECTURE.md).
- [Dependencies](docs/DEPENDENCIES.md), [technical decisions](docs/TECHNICAL_DECISIONS.md).
- [Roadmap + acceptance tests](docs/ROADMAP.md), [kết quả M1](docs/M1-VALIDATION.md).
- [Khả năng đã xác minh](docs/VERIFIED_CAPABILITIES.md), [phân phối và license](docs/DISTRIBUTION.md).
- [Quy ước biên tập tiếng Việt](docs/CONTENT-EDITORIAL-STANDARDS.md).
- [Chọn vị trí lưu ảnh trước khi upload](docs/MEDIA-STORAGE.md): thư viện chung ngoài tool, thư viện riêng theo dự án và bộ ảnh cho từng bài.

Bốn báo cáo skill inventory/mapping/gap/reuse cùng bằng chứng nguồn cá nhân được giữ local trong `private-workspace/discovery/`, bị loại khỏi Git. Không sao chép skill gốc hoặc thông tin website thật vào source sản phẩm.

## Kiểm tra phát triển

```bash
npm test
npm run test:cms-php  # khi có PHP/PDO SQLite
npm run check:source
```

[AGENTS.md](AGENTS.md), [Contributing](CONTRIBUTING.md), [Security](SECURITY.md), [Changelog](CHANGELOG.md).

Phát hành theo [giấy phép MIT](LICENSE). Dependencies giữ giấy phép riêng của chúng.
