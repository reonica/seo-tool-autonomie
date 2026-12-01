# SeoNomie M1 — chạy nền tảng local

## M1 làm được gì?

M1 tạo website profile và job, lưu checkpoint trong SQLite, ngăn hai runner giữ cùng job, duyệt đúng bản nháp fixture, resume, export và backup/restore. Đây là nền móng cho engine SEO, chưa tự nghiên cứu hay viết bài thật.

| Thành phần | Dùng để làm gì | Sau đó xây gì |
|---|---|---|
| TypeScript | Kiểu dữ liệu và source dễ bảo trì | Module SEO, media, CMS/hosting cùng dùng contracts |
| Node.js | Chạy công cụ trên máy | Chạy tools/connector được chọn |
| SQLite local | Nhớ website/job/checkpoint/artifact/approvals | Content/media indexes và evidence ledger |
| JSON Schema | Bắt cấu hình/output sai trước khi lưu/chạy | Brief, evidence, audit, publishing contracts |
| CLI | Lối gọi công cụ từ Terminal hoặc Codex | Có thể thêm dashboard sau, không phải website công khai |

## Cài và kiểm tra

Dùng Node 24.22.1 theo `.nvmrc`, npm có sẵn. Tại thư mục repository:

```bash
npm ci --ignore-scripts
npm run build
npm run cli -- doctor
npm run demo
```

Demo chạy offline với tên/URL giả, không cần credentials. Nó tự tạo workspace tạm, ghi đường dẫn trong kết quả, dừng gate rồi tự duyệt fixture để trình diễn. `NOT_PUBLISHED` và `audit: NOT_PERFORMED` là kết quả đúng.

## Tạo website profile

Chọn **một thư mục riêng ngoài source** cho runtime. Lệnh sau dùng `--workspace` để ví dụ dễ chạy trên macOS/Linux; cũng có thể đặt `SEONOMIE_WORKSPACE` ở môi trường của bạn. Không cần sửa source.

```bash
npm run cli -- init --profile config/examples/website.json --workspace "$HOME/.local/share/seonomie"
npm run cli -- sites --workspace "$HOME/.local/share/seonomie"
npm run cli -- profile --site example --workspace "$HOME/.local/share/seonomie"
```

Hoặc chạy onboarding tương tác trong Terminal:

```bash
npm run cli -- init --workspace "$HOME/.local/share/seonomie"
```

Onboarding hỏi ID, tên, domain HTTPS và cách bàn giao. Chạy không tương tác thì dùng `--id`, `--name`, `--domain`, optional `--delivery`. Profile M1 là cấu hình tối thiểu cho identity, market, locale, timezone, audience, voice, SEO, media và publishing policy; chi tiết CMS/template/media sẽ mở rộng theo module về sau.

Preset mặc định ưu tiên Việt Nam: `VN`, `vi-VN`, `Asia/Ho_Chi_Minh`, giọng tiếng Việt. Có thể truyền `--preset <json>` với cấu trúc như `config/presets/vietnam.json` để đổi thị trường/branding rồi tạo site mới. Việc đổi tên hiển thị không tự tạo nguồn nghiên cứu, chất lượng biên tập hay connector cho thị trường mới.

Database là nguồn profile chuẩn của M1. `profile` xuất bản cấu hình không chứa credential references; có thể lưu JSON và import bằng `init --profile` vào workspace mới. Không ghi đè site ID đã tồn tại; M1 chưa có lệnh update profile hoặc migrate profile từ phiên bản tương lai.

## Chọn nơi lưu ảnh trước khi dùng workflow media

M1 chưa có media pipeline hoặc Apple Photos connector. Trước khi chạy pilot media hoặc dùng module tương lai, người dùng chọn thư viện dùng chung **ngoài thư mục tool**, thư viện ảnh riêng của dự án và thư mục chứa tối đa 3 ảnh cho bài. Đích CMS/hosting được xác nhận riêng trước upload. Không đặt ảnh thật hoặc đường dẫn máy cá nhân trong source để đóng gói. Xem [hướng dẫn chọn vị trí lưu ảnh](../MEDIA-STORAGE.md), gồm cách dùng ảnh đã xuất từ Photos qua nguồn local.

## Tạo job, kiểm tra và duyệt demo

```bash
npm run cli -- order --site example --keyword "chủ đề minh họa" --demo --request-key sample-001 --workspace "$HOME/.local/share/seonomie"
```

Lấy `id` từ kết quả, dùng thay `<JOB_ID>`:

```bash
npm run cli -- run --site example --job <JOB_ID> --workspace "$HOME/.local/share/seonomie"
npm run cli -- status --site example --job <JOB_ID> --workspace "$HOME/.local/share/seonomie"
```

Khi job chờ duyệt, đọc artifact `fixture-draft`, lấy đúng `hash` thay `<ARTIFACT_HASH>`:

```bash
npm run cli -- approve --site example --job <JOB_ID> --artifact-hash <ARTIFACT_HASH> --action review-demo --workspace "$HOME/.local/share/seonomie"
npm run cli -- resume --site example --job <JOB_ID> --workspace "$HOME/.local/share/seonomie"
npm run cli -- export --site example --job <JOB_ID> --file --workspace "$HOME/.local/share/seonomie"
```

`review-demo` chỉ duyệt fixture local. Không có lệnh publish CMS/hosting trong M1. `order` không có `--demo` tạo job live đang xếp hàng, nhưng `run` sẽ báo `LIVE_RUNNER_NOT_IMPLEMENTED`; không tự đổi job live thành demo.

`--request-key` trả lại job cũ khi input giống nhau, báo conflict khi đổi input. Không có key thì mỗi order là một job mới có chủ ý; `run/resume` cùng job không tạo lại các checkpoint đã lưu.

## Recovery và giới hạn

Job crash có thể tiếp tục sau khi lease cũ hết hạn (mặc định khoảng 30 giây). Lỗi `FAILED` cần xử lý nguyên nhân rồi `resume --retry`; mỗi lần bắt đầu stage đều tiêu một phần `maxSteps`, kể cả thất bại. Đổi runner version hoặc checkpoint bị sửa sẽ bị chặn, không tự đoán cách migrate.

Budget M1 đo số stage attempts và thời gian thực thi quan sát được, chưa có token billing. Thời gian máy bị tắt giữa một stage chưa được đo đầy đủ; số attempts đã reserve vẫn được giữ. `WAITING_BUDGET` cần xem lại job; M1 chưa có lệnh cấp thêm budget hoặc sửa lại input job đã chạy. Có thể tạo order mới có cấu hình phù hợp sau khi kiểm tra nguyên nhân.

## Backup và restore

```bash
npm run cli -- backup --workspace "$HOME/.local/share/seonomie"
npm run cli -- restore --backup <SNAPSHOT_PATH> --workspace "$HOME/.local/share/seonomie-restored"
```

Lệnh backup dùng SQLite backup API và trả đường dẫn snapshot trong workspace. Restore kiểm integrity/schema, chỉ nhận workspace chưa có DB. Không dùng một bản copy main database còn WAL chưa hợp nhất. Snapshot chứa dữ liệu riêng và references cấu hình; giữ ngoài Git.

Gỡ công cụ không yêu cầu xóa workspace. Khi muốn dọn demo, chỉ xóa đúng thư mục demo tạm đã được lệnh trả về sau khi không còn cần dữ liệu; không có lệnh uninstall tự xóa dữ liệu người dùng.

## Skill Codex

Entry skill nằm tại `.agents/skills/seonomie/SKILL.md`. Mở repository này bằng Codex để host discover skill theo cơ chế repo skills. Skill gọi CLI; không sao chép plugin/browser quyền của phiên chat sang máy người dùng khác. M1 không cần API key.
