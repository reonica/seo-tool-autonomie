# M1 — kết quả kiểm tra ngày 29/11/2026

## Đã triển khai

- Workspace runtime ngoài source; profiles/jobs/artifacts lưu trong SQLite có migration checksum và website scope.
- JSON Schema v1 cho website profile, market/branding preset, order và output artifact; credential fields thô bị từ chối, profile export loại credential references.
- CLI onboarding bằng hỏi đáp, flags hoặc JSON import; mặc định Việt Nam; không sửa core khi thêm website/locale khác.
- Job ID và request key chống gửi order trùng, checkpoint atomic, lease/heartbeat, kiểm runner version và artifact/input hashes khi resume.
- Ngân sách stage attempts/thời gian, mã lỗi được kiểm soát, explicit retry; demo approval gắn site/job/hash/action.
- Operation ledger lưu intent/receipt và giữ trạng thái cần reconciliation; chưa gọi bất kỳ external publishing action nào.
- Consistent SQLite backup, integrity/schema check khi restore vào workspace mới; từ chối restore từ main DB có WAL chưa hợp nhất.
- Extension fixture offline, repo entry skill Codex, source allowlist và CI build/test được cấu hình.

## Bằng chứng local

Môi trường đã kiểm: macOS ARM64, Node 24.22.1, SQLite 3.53.4 qua `node:sqlite`. Không suy khả năng hỗ trợ mọi OS từ máy hiện tại.

| Kiểm tra | Kết quả |
|---|---|
| TypeScript strict build | PASS |
| Behavioral tests | 16/16 PASS |
| Hai website + profile quốc tế giả lập | PASS; không đọc chéo jobs/artifacts/reports |
| Sai schema/domain/locale/credential fields | PASS; không in giá trị lỗi riêng |
| Request deduplication, approval, repeated resume | PASS; không nhân đôi checkpoint |
| Hai store cùng lease, stale runner | PASS |
| Tiến trình thoát đột ngột sau checkpoint đã commit | PASS; resume giữ artifact ID cũ |
| Failed stage + retry/time budget | PASS; retry hữu hạn, lỗi raw không đi vào report |
| Runner drift / artifact bị sửa | PASS; chặn resume |
| Operation receipt và ambiguous result | PASS; không tự reset để retry |
| Backup/restore/migration checksum | PASS |
| Workspace trong source / state symlink | PASS; bị chặn |
| Demo với network APIs bị vô hiệu hóa | PASS; COMPLETED + NOT_PUBLISHED + NOT_PERFORMED audit |
| Clean install vào source copy riêng | PASS; `npm ci --offline --ignore-scripts` từ cache, build + 16 tests |
| Repo skill validator chính thức | PASS; dùng PyYAML trong Python environment tạm, không thêm Python vào core |
| Npm advisory audit tại thời điểm kiểm | 0 vulnerabilities được báo |
| Source selection | Loại runtime/private-workspace, node_modules và build output |
| Original skill fingerprints | 69 source files không đổi |

Clean install dùng cache npm đã tải, chứng minh lockfile và source độc lập với `node_modules`/build cũ; không phải bằng chứng registry luôn truy cập được. CI được cấu hình cho Linux/macOS; kết quả remote phải xem theo run/commit trên GitHub, không suy từ local PASS.

## Giới hạn hiện tại và bước sau

Đây là foundation đã chạy, chưa phải SEO tool end-to-end. Fixture có ba stage minh họa, không phải đầy đủ 16 stage nghiên cứu/viết/xuất bản của handover. Không có content/media index thật, gọi AI, crawl website, chọn ảnh, CMS browser adapter hay hosting upload.

M1 chưa có cập nhật profile/job input/budget sau khi chạy, migration phiên bản tương lai hoặc tự reconciliation remote. Core contracts và ledger chuẩn bị ranh giới cho việc đó. Extensions là code tin cậy, không phải sandbox mã bất kỳ. Budget hiện đo stage/time quan sát được; không đo chính xác thời gian máy tắt giữa stage hoặc billing token.

Repo `seo-tool-autonomie` là source công cụ, tách khỏi repo website. Có thể dùng preset/profile khác khi mở rộng thị trường hoặc đổi thương hiệu; nguồn dữ liệu, editorial quality và tích hợp địa phương vẫn cần phát triển ở các mốc tiếp theo. M2 bắt đầu engine SEO/content; M3 media; M4 CMS/hosting; M5 end-to-end; M6 đóng gói.
