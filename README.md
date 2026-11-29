# SeoNomie

Bộ công cụ vận hành nội dung SEO local, ưu tiên thị trường Việt Nam. Tên repository: **seo-tool-autonomie**. Công cụ phục vụ nhiều website qua profile riêng; website Seonomie và repository website của nó là một sản phẩm tách biệt.

**Hiện trạng:** M1 foundation đã triển khai. Có onboarding, SQLite state, job/checkpoint/lease, duyệt fixture, backup/restore, export và demo offline. Chưa có nghiên cứu/viết bài SEO thật, media pipeline hoặc tự đăng qua CMS/hosting. M2–M5 là các bước tiếp theo.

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
| [Extensions](extensions/README.md) | Offline fixture runner hiện có; CMS browser, hosting, media và AI adapters phát triển sau |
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

Bốn báo cáo skill inventory/mapping/gap/reuse cùng bằng chứng nguồn cá nhân được giữ local trong `private-workspace/discovery/`, bị loại khỏi Git. Không sao chép skill gốc hoặc thông tin website thật vào source sản phẩm.

## Kiểm tra phát triển

```bash
npm test
npm run check:source
```

[AGENTS.md](AGENTS.md), [Contributing](CONTRIBUTING.md), [Security](SECURITY.md), [Changelog](CHANGELOG.md).

Giấy phép phân phối cuối cùng chưa được chọn. Dependencies giữ giấy phép riêng; public source không đồng nghĩa đã cấp quyền phân phối mọi phần theo MIT/Apache.
