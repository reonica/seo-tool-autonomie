# SeoNomie development

This repository is a local SEO tool, separate from any production website. Deploying this repository as a website is not part of its workflow.

- Core owns schemas, state and orchestration; extensions supply task-specific runners and delivery/media adapters. Keep private profiles and runtime databases outside source.
- Current implementation is M1: offline foundation, not researched SEO content or a publishing connector. Preserve truthful capability/status reporting.
- Vietnam-first defaults live in `config/presets/vietnam.json`. Profiles select markets/locales; do not bake a real site's brand, domain, author or business rules into core, fixtures or examples.
- Use `example.com` and neutral synthetic data. Do not copy original project skills/private documents into the repository without the required rights and provenance.
- Run `npm ci --ignore-scripts`, `npm test`, and `npm run check:source` for relevant changes. Use Node 24.22.1 (supported baseline). A new skill is validated with the host skill-creator validator when available.
- Preserve SQLite checkpoints, website scoping, immutable operation receipts, runner versions and approval hashes. Ambiguous external writes must be reconciled before retry, not resent blindly.
- Never upload `private-workspace`, runtime files, secrets or `node_modules`. Source backup and website deployment have separate boundaries. Existing user authorization remains valid; do not add unrelated approval steps.
