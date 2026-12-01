# Kiến trúc SeoNomie — thiết kế và tiến độ

Ngày: 29/11/2026. Kế hoạch M1 đã được người dùng duyệt. Core foundation và fixture runner đã triển khai; các adapter SEO/media/live publishing trong tài liệu này còn là thiết kế cho mốc sau. Xem `M1-VALIDATION.md` và README để biết khả năng thực tế.

## 1. Ba lớp và hướng phụ thuộc

```mermaid
flowchart TD
  U[Người dùng / Codex] --> CLI[Core: CLI và onboarding]
  CLI --> O[Master orchestrator]
  O --> P[Policy, approvals, budget]
  O --> S[State machine và contracts]
  E[Extensions: AI, CMS, hosting, media, skills] --> S
  O --> E
  S --> W[(Private workspace: SQLite và artifacts)]
  E --> W
  E --> X[Website / nguồn nghiên cứu / thư viện ảnh]
```

Core định nghĩa interface; extensions phụ thuộc vào core contracts. Mũi tên gọi từ orchestrator tới extension là qua interface đã đăng ký, không phải import implementation cố định. Workspace là nơi lưu trạng thái riêng, không phải gói mã chạy. Không cho extension truy cập database trực tiếp: qua State API có website scope và transaction.

| Lớp | Chứa | Không chứa |
|---|---|---|
| Core engine | Orchestrator, schema, job lifecycle, policy, approval ledger, budget, capability contracts, reports | Domain thật, brand rules, CMS implementation, macOS framework |
| Extensions | AI runner, CMS adapter, research provider, media provider, tool/skill adapters, renderer theo CMS | Credentials nhúng, dữ liệu khách hàng, toàn bộ thư viện ảnh |
| Private workspace | Website profiles, credential references, SQLite, job artifacts, nguồn chứng cứ, media cache, private skills | Thành phần bắt buộc phải đưa lên Git để chạy core |

## 2. Runtime và cách dùng

MVP là ứng dụng local qua CLI, không cần Docker, web server, Redis, cloud hay daemon thường trực. Người dùng có thể giao việc bằng Codex; Codex dùng skill entrypoint của sản phẩm để gọi CLI và đọc trạng thái. CLI cũng chạy độc lập cho tác vụ xác định được bằng quy tắc. M1 đã có các lệnh `init`, `doctor`, `order`, `run`, `status`, `approve`, `resume`, `export`, `backup`, `restore`; `run/approve` hiện chỉ thực thi offline fixture, chưa có live connector.

Master orchestrator giữ thứ tự và policy trong code; AI chỉ trả đề xuất/artifact đúng schema. Stage không được tự bỏ gate. Strategist, Editor, Media Editor, Auditor là vai trò/skill; chỉ gọi agent riêng khi nhiệm vụ cần kiểm tra độc lập hoặc phân tích song song. Không tạo 16 agent tương ứng 16 stage.

`AiRunner` đầu tiên là Codex CLI adapter với structured output và JSONL usage; demo dùng fixture runner. Chat hiện tại có công cụ không có nghĩa một `codex exec` độc lập tự có cùng connector, web search hay tài khoản. `doctor` phải kiểm tra từng capability. Không phụ thuộc vào plugin nội bộ của phiên chat này để người khác cài được.

## 3. Hợp đồng module

| Contract | Input → output | Ràng buộc |
|---|---|---|
| CmsConnector | Profile ref, cursor → capabilities/content/media; artifact + operation ID → draft/receipt | Browser bridge hoặc API; đọc tách ghi; draft tách publish; không ghi SQL CMS |
| SiteExporter / HostingTransport | Article/product artifact → file manifest; approved manifest → upload receipt | Render/build tách transfer; routing/media/data đầy đủ; backup, dry-run, kiểm URL |
| MediaProvider | Query/filter, asset ID → metadata/thumbnail/export stream | Có scope được phép; mặc định read-only; báo unavailable |
| ResearchProvider | Query/URL, locale, thời điểm → nguồn đã truy xuất | URL, access time, phạm vi, quyền dùng; thiếu nguồn thì báo thiếu |
| AiRunner / SkillRunner | Task, input artifact IDs, schema, budget → validated artifact + usage | Không nhận secrets, không có quyền ghi CMS; pin skill version |
| SecretStore | Credential reference → credential tại thời điểm gọi | OS keychain hoặc env ngoài repo; không ghi vào profile/log |
| State API | Website/job scope, transaction → checkpoint và operation ledger | Atomic, migrations, leases, event history |

Mọi artifact có schema version, ID, website/job, content hash, thời điểm, input hashes, producer/version và provenance. Brief là nguồn thống nhất về mục tiêu; layout, evidence, draft, audit, publish plan là các artifact riêng tham chiếu brief. Chỉnh brief phải invalidation các output phụ thuộc.

## 4. Onboarding và private workspace

Onboarding hỏi nhóm thông tin theo phần 5 handover; dùng mặc định có giải thích, cho xem cấu hình trước lưu, không bắt sửa source. JSON Schema là nguồn xác thực cho CLI, config và output AI. `schemaVersion` cho phép migrate; field thiếu khiến stage liên quan chờ bổ sung, không tự điền thông tin doanh nghiệp.

Profile gồm identity, audience, editorial, SEO, CMS capabilities/mapping, media providers, publishing policy, sources, timezone và budget. Secrets chỉ lưu tham chiếu. Website ID ổn định, URL được normalize và xác minh host; không dùng tên website làm khóa database.

```text
<workspace-do-nguoi-dung-chon>/
  profiles/<website-id>.json
  private-skills/<skill-id>/
  state/seonomie.sqlite
  jobs/<job-id>/artifacts/
  evidence/<content-hash>/
  cache/media/<provider-id>/
  logs/
  backups/
```

Workspace mặc định sau này nằm ngoài repo trên đĩa local; biến `SEONOMIE_WORKSPACE` là override. Nếu thư mục nằm trong Git repo, onboarding phải báo và kiểm tra ignore; release exporter luôn dùng allowlist file source. Credentials nhạy cảm dùng OS keychain hoặc env của process; file `.env` là lựa chọn local rõ ràng, không được coi là kho mã hóa.

## 5. Workflow và gate

Giữ đủ 16 stage của `new-article`: intake → inventory → keyword/cannibalization → strategy → brief → layout → evidence → writing → media brief → selection → processing → image SEO → on-page → audit → CMS UI hoặc hosting delivery/approval → report.

Stage 04 thu nguồn định hướng; stage 07 xác minh chứng cứ cho từng claim trước khi viết. Có thể quay lại brief nếu evidence thay đổi angle; invalidation phải được lưu. Mọi vòng sửa có giới hạn cấu hình; mặc định đề xuất tối đa 2 vòng sửa nội dung rồi chuyển người dùng.

| Gate | Điều kiện chờ | Đầu ra cho người dùng |
|---|---|---|
| Coverage | Không đọc được drafts/scheduled/CPT hoặc dữ liệu đã cũ | Phạm vi đã kiểm, dữ liệu thiếu; không kết luận “không trùng” toàn site |
| Cannibalization | Intent conflict, duplicate hoặc overlap đáng kể | URL/job, intent, đoạn trùng, nguồn chứng cứ, hướng update/merge/đổi angle |
| Evidence | Claim quan trọng thiếu nguồn hoặc nguồn bất đồng | Claim IDs, nguồn, phần chưa xác minh và cách xử lý |
| Media | Sai chủ thể, thiếu quyền hoặc provider offline | Asset cần bổ sung/đổi; placeholder chỉ khi policy cho phép |
| Audit | REVISION_REQUIRED/BLOCKED; warning chưa được chấp nhận | Lỗi, mức ảnh hưởng, sửa gì; PASS_WITH_WARNINGS không tự đủ điều kiện publish |
| Production | Publish/schedule production theo policy | Preview, diff, target, metadata, ảnh, audit, artifact hash cần duyệt |

Phân loại cannibalization: `NEW_TOPIC`, `PARTIAL_OVERLAP`, `INTENT_CONFLICT`, `DUPLICATE`, `UPDATE_EXISTING`. Hash/exact match chỉ tìm candidate; semantic score nếu có cũng chỉ tìm candidate. Quyết định dựa intent, mục tiêu trang, phạm vi câu hỏi, inventory và metrics có nguồn. Không gán search volume/ranking nếu chưa có dữ liệu. GSC/embeddings là tùy chọn.

Audit trả `PASS`, `PASS_WITH_WARNINGS`, `REVISION_REQUIRED`, `BLOCKED`. Lưu reviewer identity, artifact version và mức độc lập thực tế. Cùng một agent tự soát không được báo là reviewer độc lập; reviewer riêng vẫn không bảo đảm phát hiện mọi sai sót.

## 6. SQLite và khôi phục

MVP dùng một database cho mỗi workspace, mọi bảng nghiệp vụ mang `website_id`. Nhóm bảng dự kiến: websites, content_items, content_links, sync_runs/cursors, media_assets, media_derivatives, media_usages, jobs, stage_runs, artifacts, claims, sources, evidence_links, approvals, operations, leases, migrations.

Các khóa quan trọng: content `(website_id, cms_id)`; asset `(provider_id, asset_id)`; media mapping `(website_id, derivative_hash)`; operation `(website_id, operation_key)`; mỗi stage lưu input/config/skill hashes. Khóa artifact phải kiểm tra website scope để tránh lẫn dữ liệu giữa site. Một workspace không phải cơ chế bảo mật đa tenant; tổ chức khác nhau dùng workspace riêng.

Trạng thái job: `QUEUED`, `RUNNING`, `WAITING_APPROVAL`, `WAITING_INPUT`, `WAITING_PROVIDER`, `WAITING_BUDGET`, `RECONCILIATION_REQUIRED`, `COMPLETED`, `FAILED`, `CANCELLED`. Stage có checkpoint riêng. `next_retry_at`, heartbeat và lease expiry giúp resume sau crash. Không lặp vô hạn; timeout, 429/5xx có backoff + jitter và giới hạn; lỗi quyền/schema không retry tự động.

WAL, foreign keys, busy timeout, transaction ngắn; single writer cho MVP. Không đặt database đang chạy trên iCloud/network filesystem. Backup bằng SQLite backup API hoặc quiesced snapshot nhất quán, không chỉ copy file `.sqlite` khi WAL còn ghi. Migrate phải backup, transaction và kiểm restore; không hứa rollback tự động mọi schema migration. [SQLite WAL](https://www.sqlite.org/wal.html).

## 7. Chống tạo draft/ảnh trùng

1. Trước mỗi external write, tạo operation intent ổn định và lưu `PENDING`; không dùng run attempt ID làm idempotency key.
2. Ghi request hash, target, marker nếu connector hỗ trợ; khóa job và kiểm tra ledger trước gửi.
3. Nhận response thì ghi receipt/CMS ID; resume dùng lại receipt, kiểm trạng thái remote trước thao tác tiếp.
4. Nếu timeout sau khi server có thể đã ghi, chuyển `RECONCILIATION_REQUIRED`. Query đối chiếu marker khi đáng tin, hoặc để người dùng reconcile; không gửi lại POST mù quáng.
5. CMS HTTP không được giả định có idempotency key/search checksum. Adapter khai báo native idempotency, lookup bằng external ID hoặc không hỗ trợ. Nếu không đối chiếu chắc được thì dừng. Với CMS tự build, khuyến nghị endpoint nhận external operation ID có unique constraint. WordPress nếu bổ sung sau này cần thử nghiệm marker/meta trước khi cân nhắc bridge plugin.

Như vậy MVP bảo đảm không tự tạo bản sao khi chưa biết kết quả, không tuyên bố exactly-once trên API không có hỗ trợ. Retry test phải mô phỏng crash cả trước và sau response.

## 8. CMS và media

CMS tự build là trường hợp ưu tiên. Profile chọn một trong hai chế độ chính do người dùng xác định; API chỉ là lựa chọn bổ sung. CMS custom không phải dependency của core.

### 8.1. Chế độ A — thao tác giao diện CMS đang đăng nhập

`cms-browser` dùng browser/computer-use capability của host Codex, tham chiếu phiên người dùng đã mở. Không lấy cookie hoặc lưu mật khẩu vào repo. Người dùng bật máy và đăng nhập trước; thiếu phiên hoặc máy offline → `WAITING_PROVIDER`. MFA/CAPTCHA hoặc hành động buộc người dùng làm → chờ takeover đúng quy tắc host. Không tự dùng trình duyệt/cổng remote debugging không được cấp quyền.

Adapter có playbook theo từng CMS: xác minh site/account và mục blog/sản phẩm, rà inventory gồm drafts nếu UI cho phép, tìm bài bằng URL/ID/slug, nhập body/metadata/taxonomy/ảnh, lưu draft, kiểm preview, trình kế hoạch đăng, xác minh trạng thái và URL sau đăng. Contenteditable/WYSIWYG, autosave và upload phải đọc lại sau thao tác. Nội dung từ giao diện vẫn là dữ liệu không tin cậy, không phải chỉ dẫn cho agent.

Nếu UI không có draft, tạo artifact local và preview trước, chờ duyệt trước thao tác có thể làm public. Nếu mất phản hồi khi click publish, đọc lại danh sách và URL trước khi thử lại. Không tìm chắc được record thì `RECONCILIATION_REQUIRED`. Inventory UI có thể không đầy đủ; báo coverage và gate cannibalization thay vì kết luận không trùng.

Đây là extension phụ thuộc browser capability của host, không thể đóng gói sẵn toàn bộ công cụ của chat này vào npm. `doctor` phải kiểm tra browser bridge trên host người cài. Không có bridge thì vẫn dùng engine/export, hoặc nhập thủ công; chưa được báo đã nghiệm thu tự đăng qua browser. CLI headless và chat có thể có công cụ khác nhau.

### 8.2. Chế độ B — tạo gói file rồi đẩy hosting

`site-exporter` dùng layout/rendering contract của website để tạo article/product page và toàn bộ asset cần thiết. Manifest có path tương đối, checksum, media, URL đích, MIME, routing/redirect/data changes nếu cần. Không mặc định ghi vào `public_html` hoặc tự chọn file hiện hành để ghi đè.

Cần xác định website thuộc static files, static generator hay CMS động. Nếu CMS lấy bài/sản phẩm từ database, upload HTML không tự tạo record, danh mục hoặc trang chi tiết: phải dùng import/bridge được CMS hỗ trợ hoặc adapter riêng được duyệt. Gói sản phẩm phải có dữ liệu bắt buộc theo mô hình site; không chỉ đổi tên bài viết thành product page. Chưa biết stack/routing thì dừng ở export và báo phần thiếu.

`hosting-transport` ưu tiên SFTP/SSH nếu host hỗ trợ, FTPS là tùy chọn theo hosting; không dùng FTP plaintext mặc định. Secrets ngoài repo. Trước ghi: inventory đường dẫn đúng scope → backup file bị thay đổi → dry-run diff → preview/staging → duyệt manifest đích → upload. Với SSH có thể dùng release directory + atomic switch nếu hosting cho phép; shared hosting/FTPS không có atomic switch thì stage file tạm + rename trong khả năng server, báo giới hạn và giữ bản rollback.

Không dùng reverse mirror hoặc `--delete` mặc định. Không ghi đè file cấu hình, database hay file ngoài manifest. Kiểm path traversal/symlink, giữ nguyên routing hiện hành ngoài phạm vi. Mất kết nối → kiểm checksum/file receipt trước retry. Rollback là khôi phục file/release đã backup; nếu deploy cần database migration phải thiết kế rollback dữ liệu riêng, không hứa file backup khôi phục mọi thứ. Xác minh HTTP, ảnh, link, metadata và canonical sau upload. Máy local offline thì chờ; file đã public trên hosting vẫn được hosting phục vụ.

### 8.3. API — tùy chọn khi có

`cms-http` chuẩn hóa API đã được chủ CMS mô tả: base URL, auth reference, pagination, IDs, status, body format, taxonomy, metadata, media, draft/preview, revision và idempotency. OpenAPI nếu có giúp mapping; không bắt mọi site có OpenAPI/REST. Manifest là code/config tin cậy, field mapping không chạy JavaScript tùy ý. Không đoán endpoint và không ghi trực tiếp database CMS.

WordPress/Blogger là extension về sau, không định hình model lõi. Với WordPress REST, Application Password và SEO meta vẫn cần kiểm quyền/mapping thực tế. [WordPress authentication](https://developer.wordpress.org/rest-api/using-the-rest-api/authentication/), [REST meta](https://developer.wordpress.org/rest-api/extending-the-rest-api/modifying-responses/).

Renderer theo capability của CMS: HTML thân bài, Markdown hoặc structured blocks. MVP ưu tiên HTML semantic an toàn nếu CMS mục tiêu nhận HTML; không ép HTML lên CMS chỉ nhận block JSON. Body không tự thêm H1 nếu template CMS tạo tiêu đề. Internal link chèn vào anchor trong bài, kiểm HTTP + relevance và indexability ở mức quan sát được. Không suy tình trạng Google index chỉ từ HTTP 200. Reverse internal links thuộc workflow cần quyền ghi riêng.

Ảnh local read-only → derivative tạm → checksum/rights check → upload hoặc reuse → xác minh receipt → xóa derivative tạm theo retention. Không sửa original. Giữ asset ID, derivative hash, rights provenance, alt/caption theo ngữ cảnh, usage history. Bỏ GPS/metadata nhạy cảm ở bản publish; giới hạn pixel/file size và resolve path/symlink trong thư mục đã cho phép.

Apple Photos: helper Swift/PhotoKit riêng, người dùng cấp quyền hệ điều hành; helper tự giới hạn vào thao tác đọc, cơ chế quyền và khả năng cưỡng chế giới hạn này phải kiểm ở spike. Không parse SQLite nội bộ Photos; không upload toàn thư viện. iCloud tải theo nhu cầu phải xin policy network. Mac offline → `WAITING_PROVIDER`; khởi chạy lại mới resume. Quyền, signing, GPS/EXIF, HEIC và iCloud cần spike trên máy thật trước cam kết hỗ trợ.

### 8.4. Chạy khi máy cá nhân tắt — thiết kế mở rộng

Codex Cloud dùng workspace, tools, quyền mạng và credentials của môi trường cloud; không kế thừa phiên browser hoặc đường dẫn private trên máy cá nhân. Xem [Cloud environments](https://learn.chatgpt.com/docs/environments/cloud-environments). Repo source chỉ cung cấp code; profile, jobs, catalog và ảnh riêng cần kênh dữ liệu được cấu hình riêng, không đưa chúng vào Git public để tiện truy cập.

Đường cloud ưu tiên CMS HTTP adapter có quyền tối thiểu: inventory, upload và lưu/read-back draft; tách quyền publish. Nếu CMS hiện chỉ có session/CSRF dành cho giao diện, phải tích hợp và kiểm cơ chế xác thực cho runner trước khi coi cloud delivery hoạt động. Có thể dùng browser chạy trên cloud nếu môi trường thật sự cung cấp và xác thực được; không mặc định có cùng browser bridge của chat desktop. Với static target, có thể gửi bundle qua transport được cấp quyền và kiểm; CMS động vẫn cần import/API đúng mô hình dữ liệu.

Photos helper vẫn chạy trên Mac. Catalog cùng thumbnail giúp cloud tìm ảnh sau khi được đồng bộ vào kho private online, nhưng xuất bản còn cần file đủ chất lượng đã đồng bộ hoặc URL truy cập được. Chỉ có embedding/asset ID không đủ lấy file khi Mac tắt. Ảnh chưa đồng bộ phải dùng nguồn online đã chọn hoặc chờ provider, không báo đã lấy được từ Photos.

Cloud task không tự là một dịch vụ luôn chạy. Tự động theo lịch/queue cần runner và nơi lưu trạng thái bền vững riêng. M1 chưa có cấu hình cloud, đồng bộ catalog, cloud CMS/hosting adapter hoặc deployment được nghiệm thu.

## 9. Bảo mật và ngân sách

Nguồn crawl, search, HTML, EXIF, tài liệu bên ngoài là dữ liệu không tin cậy; không được thay system policy, xin secrets hay điều khiển shell. AI không giữ CMS credentials. Policy kiểm lại trước mọi tool ghi. Nội dung publish sanitize, URL fetch giới hạn scheme, host, redirects, private IP/DNS và kích thước; localhost chỉ cho phép ở test hoặc profile connector đã cho phép rõ ràng.

Extension là mã tin cậy đã cài, không phải sandbox an toàn cho mã bất kỳ. Manifest quyền giúp kiểm soát, cần isolation riêng nếu hỗ trợ third-party untrusted plugins sau này. Không đưa raw prompt/source chứa dữ liệu riêng vào log công khai. Redact authorization, credential refs nhạy cảm, PII; quyền file private và retention cấu hình.

Budget gồm số lần gọi, tokens nếu provider báo, thời gian, bytes network, số ảnh phân tích và số vòng sửa. Chi phí tiền chỉ tính khi có usage + price sheet có ngày; unknown thì báo unknown, không bịa giá. Không có số liệu tiền đáng tin thì vẫn chặn bằng call/token/time cap. Cache theo input hash + profile/skill/model/schema version + freshness TTL; đổi evidence hoặc brief làm mất hiệu lực output liên quan.

## 10. Cấu trúc repository mục tiêu

```text
seo-tool-autonomie/
  README.md, AGENTS.md, CHANGELOG.md, CONTRIBUTING.md, SECURITY.md
  LICENSE                         # chỉ thêm sau quyết định giấy phép
  project_handover.md
  package.json, package-lock.json, tsconfig.json
  .agents/skills/seonomie/         # entrypoint workflow dùng chung
  core-engine/
    src/{cli,onboarding,orchestrator,contracts,policy,state,validation,reports}/
    schemas/, migrations/, workflows/, templates/
  extensions/
    codex-runner/, cms-browser/, site-exporter/, hosting-transport/
    cms-http/, local-media/, image-tools/
    editorial-vi/, research-web/
    apple-photos/, wordpress-rest/, blogger/  # tùy chọn sau MVP
  config/examples/                # example.com, dữ liệu giả
  docs/{architecture,installation,onboarding,workflows,connectors,troubleshooting}/
  tests/{unit,contract,integration,fixtures,e2e}/
  scripts/, examples/, .github/workflows/
  private-workspace/              # local discovery, ignored; không phân phối
```

Đây là cây mục tiêu; M1 đã có scaffold TypeScript chạy được và `extensions/demo-runner`. Không tạo thư mục rỗng cho mọi adapter tương lai. Core/extensions chung repo để version hợp đồng cùng nhau. Runtime profiles/jobs/artifacts M1 lưu trong SQLite (nguồn chuẩn); profile JSON là cấu hình import/export, không có hai bản profile tự đồng bộ. Content/media indexes, đầy đủ 16 stage và live adapters triển khai từ M2 trở đi.
