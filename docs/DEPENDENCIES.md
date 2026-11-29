# Dependencies và technology stack — đề xuất

Ngày kiểm tra: 29/11/2026. M1 đã pin TypeScript 7.0.2, @types/node 24.19.4, Ajv 8.20.0, ajv-formats 3.0.1 trong manifests/lockfile. Runtime dùng Node 24.22.1, node:sqlite. Các thư viện HTML/XML/media và live adapters bên dưới là đề xuất cho mốc sau, chưa cài. Snapshot license từ lockfile gồm MIT, Apache-2.0 và BSD-3-Clause; chưa phải license review/SBOM phát hành cuối. Npm audit tại thời điểm kiểm báo 0 advisory.

## Runtime và development

| Thành phần | Vai trò / lựa chọn | Bắt buộc ở đâu |
|---|---|---|
| Node.js 24 LTS | Runtime local; nền máy hiện tại đã có 24.22.1 | Core MVP; baseline kiểm thử trước khi mở thêm Node major |
| TypeScript | Strict types, compile bằng `tsc`; chạy JS đã build | Development; không buộc người dùng cuối cài compiler riêng |
| npm + npm workspaces | Một repo, source core/extensions tách rõ; lockfile cho cài tái lập | Development/install; chưa cần publish từng package |
| `node:sqlite` | SQLite driver qua StorageAdapter | Core; v24.22.1 đang ghi **Stability 1.2 / release candidate**, phải pin baseline và test; không gọi là stable |
| Node built-ins | `fetch`, crypto, fs, util.parseArgs, readline, node:test | Giảm package CLI/HTTP/test không cần thiết |
| Ajv + ajv-formats | Validate JSON Schema versioned: profile, order, artifacts, manifest | Core validation; chọn dialect thống nhất và tắt coercion tự động |
| `parse5` | Parse HTML để kiểm heading, links và body structure | Content/index extensions; parser không thay sanitizer |
| `fast-xml-parser` | Sitemap XML với entity expansion/external resolution bị tắt theo cấu hình đã kiểm | Inventory extension; giới hạn size/depth/URLs |
| `sanitize-html` | Allowlist HTML của CMS và preview | HTML rendering extension; không dùng regex để sanitize |
| `sharp` | Resize/crop/WebP/compress/strip metadata của derivative | Image-tools; không kéo vào core nếu không xử lý ảnh |
| Playwright | Kiểm renderer HTML ở desktop/mobile trong test | Development tùy mốc; không thay browser bridge của phiên người dùng |

Node 24 vẫn nằm trong nhóm LTS theo bảng phát hành; chọn vì đã có trên máy và giảm thay đổi môi trường, không vì nó là major mới nhất. [Node releases](https://nodejs.org/en/about/previous-releases). Driver SQLite đã chạy truy vấn in-memory trên máy; mức ổn định phải theo [tài liệu đúng v24.22.1](https://nodejs.org/download/release/v24.22.1/docs/api/sqlite.html). Nếu candidate status/khả năng portability không đạt yêu cầu, ADR storage đổi sang driver khác sau benchmark/test trước khi code lan sang nghiệp vụ.

Sharp có binary theo nền tảng và có lưu ý về lockfile nhiều OS; cần test clean install trên từng OS hỗ trợ, không hứa HEIC chỉ vì macOS đọc được HEIC. [Sharp installation](https://sharp.pixelplumbing.com/install/). License Ajv được công bố ở [Ajv license](https://ajv.js.org/license.html); các package khác phải kiểm license của phiên bản pin và binary phụ thuộc trước phân phối.

## Dependencies theo extension

| Extension | Điều kiện | Khi thiếu |
|---|---|---|
| Codex runner | Codex CLI, auth của người dùng, structured output, capability nghiên cứu thực tế | Demo fixture hoặc `WAITING_PROVIDER`; không lấy token nội bộ của app |
| CMS browser bridge | Host có browser/computer use được cấp quyền; máy bật, đúng CMS đã đăng nhập | Chờ phiên máy; vẫn có thể soạn/export local |
| Site exporter | Template/layout, routing/build/data contract của website đích | Chỉ xuất artifact trung gian; chưa đủ điều kiện deploy |
| Hosting transport | SFTP/SSH hoặc FTPS server, root path được xác minh, secrets, backup/staging | Tạo bundle + manifest; chờ cấu hình hosting |
| CMS HTTP (optional) | API docs/mapping, auth riêng, draft/read-back nếu muốn draft flow | Dùng browser hoặc export; API không bắt buộc |
| Vietnamese editorial (optional) | Skill đã pin, quyền tái sử dụng; Python nếu gọi validator cũ | Dùng editorial contract khác; không buộc Python cho core |
| Apple Photos (sau MVP) | macOS, helper Swift/PhotoKit, quyền Photos, iCloud network policy khi cần | Local media thay thế hoặc `WAITING_PROVIDER` |
| GSC / keyword data / vision / embeddings | Account, credentials và opt-in chi phí/dữ liệu riêng | Không bịa metrics; workflow vẫn có đường chạy không dùng chúng |

SFTP có thể dùng OpenSSH có sẵn, gọi qua process arguments và kiểm host key; FTPS có thể dùng `lftp` khi được chọn, không nhúng password vào command line/log. Chọn thư viện transport khác chỉ khi interface và test cần; không cài tất cả transport mặc định. [OpenSSH sftp](https://man.openbsd.org/sftp).

## Chi phí và giới hạn

Không yêu cầu Docker, Redis, PostgreSQL, paid SEO suite, vector database, cloud media mirror hoặc Mac chạy 24/7 cho MVP. AI/search/vision có thể phát sinh chi phí theo provider/gói của người dùng; chưa có estimate tiền đáng tin khi chưa biết provider, volume và image workload. Budget có thể áp dụng call/token/time cap ngay cả khi không đo được tiền.

Pin exact versions khi implementation bắt đầu; commit lockfile, kiểm dependency audit và license/SBOM ở release. Không tự chọn version theo trí nhớ hoặc chạy `latest` trong production. Các dependency native cần test cài từ môi trường sạch.
