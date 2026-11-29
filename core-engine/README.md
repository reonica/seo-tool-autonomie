# Core engine — M1

Core TypeScript hiện có CLI/onboarding, JSON Schema, SQLite migration, website/job scope, checkpoint/lease, fixture orchestration, demo approval và operation ledger, profile/job export, consistent backup/restore.

Chưa có content/media indexes, SEO research/writing hoặc live CMS/hosting side effects. Các interface connector là ranh giới thiết kế để extensions bổ sung sau, không phải adapter đã chạy.

Dữ liệu runtime nằm ngoài source; SQLite là nguồn chuẩn cho profiles/jobs/artifacts của M1. Profile JSON dùng để import/export. [Quickstart](../docs/installation/M1-QUICKSTART.md), [kiến trúc](../docs/ARCHITECTURE.md).
