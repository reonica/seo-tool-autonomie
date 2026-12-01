# Extensions

`demo-runner/` là extension hiện đã chạy: ba fixture stages minh họa checkpoint, gate duyệt bản nháp và report. Nó không gọi AI, mạng hoặc CMS và không thực hiện audit SEO.

`cms-http/` có client TypeScript và bridge PHP cho CMSStore tương thích: inventory/get, draft-only save, media upload giữ tên, operation receipts và private checkpoints. Đã kiểm local; chưa cài production/cloud, không có publish/delete/settings API. Xem [Cloud workflow](../docs/CLOUD-WORKFLOW.md) và [connector](../docs/connectors/CMS-HTTP.md).

Các extension dự kiến: Codex/research runner, CMS browser bridge, site exporter/hosting transport, local media/image tools, editorial theo locale; API, Apple Photos, GSC, WordPress/Blogger bổ sung theo nhu cầu.

Core sở hữu state/policy; extensions nhận contract/context. Không copy skill gốc, brand profile hoặc credentials vào source. Những manifest/capability đầy đủ cho live adapters được triển khai theo milestone tương ứng. [Roadmap](../docs/ROADMAP.md).
