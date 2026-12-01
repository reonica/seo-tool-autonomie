# Workflow cloud và duyệt trên điện thoại

## Phần đã xây và phần còn thiếu

Đã có extension CMS HTTP và bridge PHP: inventory/get, upload ảnh giữ tên ngắn, lưu/read-back draft, receipt chống tạo trùng và checkpoint có version/hash trên hosting. Chạy bằng `npm run cms:cloud`; không dùng phiên browser hoặc thư viện trên Mac. Bridge mặc định tắt, chưa cài trên production, không có endpoint publish. M1 `run` vẫn là fixture offline, không biến thành live runner nhờ cài extension này.

Codex Cloud có thể thực hiện nghiên cứu/biên tập qua agent và gọi connector khi môi trường đã được cấu hình. Đây là workflow **do agent điều phối**; chưa phải scheduler/SaaS tự vận hành hay toàn bộ M2–M3 đã tích hợp engine. Sau khi kích hoạt phải chạy một bài thật trên cloud, kiểm pause/resume và read-back trước khi nghiệm thu. Apple Photos connector và đồng bộ thư viện online vẫn chưa có.

## Kiến trúc và dependencies

```mermaid
flowchart LR
  P[Điện thoại: chat Cloud và CMS] --> C[Codex Cloud: agent và CLI]
  C --> E[Core: preflight, taxonomy, hash]
  C --> H[CMS HTTP extension]
  H --> B[HTTPS bridge: quyền draft và media]
  B --> D[(SQLite và checkpoint riêng trên hosting)]
  B --> A[Ảnh public có tên ngắn]
  C --> M[Kho ảnh online được cấu hình]
  L[Mac: Photos helper trong tương lai] --> M
```

Giữ TypeScript/Node 24.22.1+ trong nhánh 24, node:sqlite/Ajv hiện có. HTTP dùng fetch của Node, không thêm npm dependency từ ngoài. Phía CMS cần PHP 8.1+, PDO SQLite, DOM, fileinfo và CMSStore/CMSValidator tương thích. Hai file bridge độc lập với mã CMS, không vendor mã website. Quyền CLI connector, network và secrets phải kiểm trên môi trường cloud thật.

Chọn Codex Cloud trước để dùng chat trên điện thoại, chưa bổ sung VPS hoặc API AI trả phí. Trạng thái/checkpoint lưu riêng trên hosting, không đưa SQLite vào Git. Catalog, bản gốc và ảnh riêng cần kho private online được chọn; chỉ có ID hoặc embedding Photos chưa đủ lấy file khi Mac tắt.

## 1. Chuẩn bị hosting một lần

Theo [CMS HTTP connector](connectors/CMS-HTTP.md), sao lưu và kiểm dry-run trước khi cài. Cài `seonomie.php` và `bridge-lib.php` vào thư mục `cms/` của site tương thích. Tạo token riêng cho site và giữ ngoài repo; hosting chỉ cần SHA-256 của token cùng cấu hình dưới đây:

| Biến trên hosting | Giá trị |
|---|---|
| `SEONOMIE_BRIDGE_ENABLED` | `1` sau khi chủ website cho phép kích hoạt; thiếu hoặc khác `1` thì tắt |
| `SEONOMIE_BRIDGE_SITE_URL` | Origin HTTPS chính xác, ví dụ `https://example.com` |
| `SEONOMIE_BRIDGE_TOKEN_SHA256` | SHA-256 của token riêng, không phải token thô |

Không bật `SEONOMIE_BRIDGE_ALLOW_LOCAL_TEST` trên hosting. Nếu hosting không cho cấu hình PHP environment, phải tích hợp cơ chế config private được kiểm; không đặt token trong file public để chạy cho nhanh.

## 2. Tạo môi trường Codex Cloud

1. Đưa bản source đã kiểm lên repo công cụ. Dữ liệu ignored trên Mac không tự đi theo source; không đẩy ảnh, credentials hoặc workspace riêng lên Git public.
2. Trong Codex, chọn **Work in → Cloud → Create environment**, đặt tên riêng và chọn repo công cụ đã kết nối. Môi trường Default không tự có bản sửa local hay credentials.
3. Cho môi trường chuẩn bị Node 24.22.1+ (<25); trong thư mục repo chạy `npm ci --ignore-scripts`, `npm run build`, `npm test`. Test PHP chạy riêng khi môi trường có PHP/PDO SQLite: `npm run test:cms-php`.
4. Cấu hình mạng cho domain CMS và các nguồn ảnh/nghiên cứu cần dùng. Không có quyền mạng thì giữ bước tương ứng ở trạng thái chờ; quyền đọc repo không cấp quyền CMS.
5. Trong **Settings → Codex Cloud → Personal vault**, thêm **Network secret** có key `SEONOMIE_CMS_TOKEN`, giá trị là token thô và Allowed domains chỉ gồm domain CMS. Dùng cùng key mà file cấu hình `tokenEnv` tham chiếu. Hoàn tất yêu cầu secret của môi trường và kiểm quyền sử dụng ở task mới. Không gửi token trong chat hoặc commit.
6. Lưu/publish môi trường. Trên điện thoại mở Codex, chọn môi trường đó, bắt đầu hoặc tiếp tục đúng chat cloud.

Các nhãn giao diện có thể thay đổi theo tài khoản. Hướng dẫn chính thức: [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments), [Codex Cloud](https://learn.chatgpt.com/docs/cloud). Cloud là nơi chạy độc lập, không phải điều khiển Mac đang tắt.

## 3. Cấu hình riêng và kiểm kết nối

Trong task Cloud tạo bản riêng từ `config/examples/cms-cloud.json`, thay endpoint và origin đúng website. `mediaRoot` là thư mục private **của task Cloud**, không phải đường dẫn trên Mac. Tạo thư mục đó và đưa ảnh được chọn từ kho online vào khi cần upload. Không copy toàn thư viện.

```bash
npm run cms:cloud -- /private/path/cms-cloud.json capabilities
npm run cms:cloud -- /private/path/cms-cloud.json inventory /private/path/inventory-tags.json
```

File `inventory-tags.json`: `{"collection":"tags"}`. Chỉ nghiệm thu khi capabilities đúng site, publish=false, đọc inventory thành công; thử thiếu/sai token phải bị từ chối. Thử một draft tổng hợp có slug riêng, đọc lại đúng ID và gửi lại cùng operation ID phải trả cùng kết quả. Bài thật đã có phải lookup ID/slug trước, không dùng thử nghiệm để tạo lại bài.

## 4. Chuỗi thao tác và ba điểm duyệt

1. Intake và inventory: nhận profile/keyword; tra bài, draft, tag và checkpoint hiện có. Ghi snapshot ngày/coverage. Tối đa 5 tag, ưu tiên tên đã dùng; tag mới đề xuất riêng trước khi tạo.
2. Nghiên cứu intent/cluster/overlap. Lưu artifact `strategy` bằng `checkpoint-save`, gồm đề xuất và các URL ownership. **Dừng để duyệt chiến lược trong chat điện thoại**; nêu job ID, version/hash và lựa chọn. Không viết tiếp chỉ vì đã chờ lâu.
3. Sau câu trả lời người dùng trong đúng chat: kiểm lại artifact/version/hash; lưu ghi nhận câu trả lời và tiếp tục brief, evidence, draft, media, audit. Đây là ghi nhận theo phiên chat tin cậy, không phải chữ ký độc lập do server xác thực.
4. Lưu checkpoint mỗi nhóm bước. Giữ body, evidence ledger và provenance riêng. Chạy content/tag/media preflight; kiểm source, không tự bịa volume/KD, link hoặc ảnh đã có trong Photos.
5. **Dừng để duyệt nội dung và bộ ảnh** với bản preview, title/SEO, tag, báo cáo và hash cụ thể. Sửa nội dung, ảnh hoặc nguồn sau duyệt cần làm rõ phạm vi thay đổi và kiểm lại.
6. Sau duyệt: tra inventory/slug một lần nữa; upload hoặc reuse ảnh; map URL thật; lưu CMS draft với version hiện tại. Đọc lại title/SEO/tag/alt/caption và preview từ record đã lưu. Giữ quy ước hình thức website, không đưa metadata giấy phép thành caption dài.
7. **Duyệt xuất bản**: báo rõ manifest gồm bài chính, ảnh, CSS theo URL và các URL sẽ tạo/cập nhật. Link nguồn gắn trực tiếp trên tên ảnh, không mặc định tạo thêm trang credit. Với bridge hiện tại, chủ website mở CMS trên điện thoại, kiểm bản nháp rồi dùng thao tác xuất bản của CMS. Worker không có quyền publish. Đăng tự động sau approval trong chat cần thêm dịch vụ approval được xác thực, ràng buộc site/action/hash/version và publisher đã kiểm; phần đó chưa triển khai. Không coi ghi chú “approved” trong checkpoint do worker ghi là quyền publish.
8. Ghi report với CMS ID/version, URLs, trạng thái và phần chưa kiểm. Chưa publish phải ghi draft. Không báo hoàn tất M2–M3 tự động chỉ vì agent hỗ trợ được một bài.

Để dùng lại ngay trong chat Cloud, giao nhiệm vụ:

> Đọc AGENTS.md và docs/CLOUD-WORKFLOW.md. Kiểm capabilities bằng cấu hình private đã cấp. Với website/profile được chỉ định, tiếp tục job theo checkpoint và inventory thật. Tự thực hiện các bước giữa ba điểm duyệt: chiến lược, nội dung/ảnh và xuất bản. Trước khi dừng, lưu checkpoint/version/hash và gửi báo cáo ngắn để tôi duyệt trên điện thoại. Không dùng review-demo cho production. Không publish bằng bridge hiện tại, không gửi credentials vào artifact. Khi provider chưa sẵn sàng, hoàn tất phần độc lập và báo rõ bước cần bổ sung.

## 5. Resume và giới hạn tự động hóa

Mở lại đúng chat Cloud trên điện thoại và trả lời quyết định; task tiếp tục từ checkpoint đã đối chiếu. Nếu mở chat mới, phải cung cấp site/job ID và kết nối đọc checkpoint, không mặc định có file của chat trước.

Khi ghi bị timeout/5xx, gọi `operation` với cùng operation ID. Nếu có receipt, dùng kết quả đó; nếu chưa có, chỉ gửi lại đúng payload và ID để server reconcile trong transaction. Đổi payload phải dùng operation ID mới; version conflict phải đọc lại trước. Không sửa/xóa record cũ để vượt conflict.

Codex Cloud không tự là một scheduler luôn chạy. Theo lịch hoặc tự thức dậy sau sự kiện cần queue/worker/wakeup riêng. Quy trình hiện tại tiếp tục khi người dùng gửi phản hồi trong chat; chưa có push notification riêng của SeoNomie hoặc webhook từ CMS đánh thức Cloud. Kiểm báo tin và mobile resume trên tài khoản thật trước khi hứa hoạt động hoàn toàn.

## 6. Roadmap kích hoạt

1. **Đã xây local:** client, bridge draft/media/checkpoint, giới hạn tag, bộ test và gói cài.
2. **Cần kích hoạt:** review gói → cho phép cài endpoint/token → cấu hình hosting và Cloud vault → probe thật, không chỉ localhost.
3. **Nghiệm thu cloud:** chạy một bài thật, đổi mạng/tắt Mac, duyệt từ điện thoại, kiểm idempotency/resume và CSS/media/read-back.
4. **Tự động hóa đầy đủ:** tích hợp live M2/M3 runner và approval/publish có xác thực; thêm trigger khi cần; sau bài đầu tiên mới triển khai Photos và đồng bộ media online.
