# Changelog

## Unreleased

- Removed `.env.example`: no code loads a `.env` file and the only variable it mentioned (`SEONOMIE_WORKSPACE`, optional) is documented in M1-QUICKSTART. `.env*` files are now always rejected by `check:source`.
- Skills phase 3: add seonomie-offpage (content-led off-page/backlink plan, Vietnamese outreach templates, tracking, risk list) and shared references for claude-seo hand-offs and data sources. New `data:gsc-overlap` command and core `readQueryPageRows`/`findQueryOverlap` list Search Console queries served by several pages (cannibalization candidates). New artifact types offpage-plan and data-snapshot.
- Skills phase 2: add seonomie-seo-plan (content roadmap, clusters, schedule, internal link map), seonomie-onpage-audit (page elements of one URL with prioritised fixes) and seonomie-content-audit (quality scoring and keep/update/merge/rewrite/remove decisions for one or many posts). All standalone at access level 0 and wired into the router, artifacts and skill map.
- Skills phase 1: each skill runs standalone with whatever input and access the user has (levels 0–3), exchanges results through shared artifact formats, and ships its own `references/` (synced from `shared/references/` by `npm run skills:sync`). Default editorial standard applies until the user asks to change it per site. Renamed keyword-review → keyword-research, editorial → content-write, cms-bridge → publish (adds export and CMS UI channels). Technical/off-page SEO points to claude-seo.
- Claude Code plugin: `.claude-plugin/` marketplace + six skills in `skills/` (seonomie, keyword-review, editorial, media, presentation, cms-bridge); Codex entry now routes to `skills/`.
- Released under the MIT License.
- Bridge fix: `sn_operation` uses `PDO::beginTransaction()`/`commit()` so CMSStore sees the open transaction on PHP 8.3 (exec('BEGIN') is invisible to `inTransaction()` before PHP 8.4). First production acceptance passed for auth, inventory, draft replay/conflict, media upload and checkpoint CAS.
- CMS HTTP client/CLI and disabled-by-default PHP bridge for inventory, draft-only saves, contextual media filenames, operation reconciliation and versioned private checkpoints; no publish permission.
- Site taxonomy preflight caps posts at five tags, reuses existing labels and flags new/duplicate tags; cloud/mobile setup and approval workflow documented.

- Standalone Vietnamese editorial preflight with content/policy hashes and explicit limits; keyword/heading/FAQ/link/image-name checks.
- Eight-word caption checks and required pre-upload/post-save media review routed through the SeoNomie entry skill; concise captions link to separate attribution records.
- Media URL classification separates share pages from unverified image candidates; no remote connector or persistent-hosting claim.
- Pilot-derived M2/M3 contracts and support for ratio-only thumbnails, managed-copy versus external-reference modes.

## 0.1.0 — 2026-11-29

- M1 local foundation: typed core contracts, versioned schemas, Vietnam onboarding preset, multi-website SQLite state, checkpoints/leases, bounded fixture execution and demo approval gate.
- Offline fixture extension, CLI, profile/job export, consistent database backup and restore to a new workspace.
- Discovery/architecture documentation, tests and repository-scoped Codex entry skill.
- Live SEO research/writing, media processing and CMS/hosting publishing are planned for later milestones.
