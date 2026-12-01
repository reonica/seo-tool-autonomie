---
name: seonomie
description: >-
  Operate the SeoNomie local SEO tool: onboard website profiles, inspect jobs,
  run its offline demo, review checkpoints, and back up or export private
  workspace data. Use inside the seo-tool-autonomie repository; distinguish
  foundation fixtures from researched content and live publishing.
---

# SeoNomie local operations

Run commands from this repository's root. Read `README.md` for setup and `docs/installation/M1-QUICKSTART.md` for command examples. Start with `npm run cli -- doctor` to report actual capabilities.

M1 implements local state and an offline fixture runner. It does not research/write real articles, inspect a real site, choose images or publish through CMS/hosting. A `COMPLETED` demo job means the fixture finished, not that SEO passed or content was published. Report the `delivery` field and keep this distinction visible.

- Onboarding: `npm run cli -- init` asks for website identity in an interactive terminal; use flags or `--profile` in noninteractive runs. Vietnam defaults come from a replaceable preset. Keep website-specific style and CMS delivery mode in its profile.
- Runtime: use `--workspace` or `SEONOMIE_WORKSPACE` outside source; do not put private profiles/databases in the repository. Profile export removes credential references. Never copy runtime data into a source commit.
- Jobs: use `order --site <id> --keyword <text> --demo`, then `run`, `status` or `resume` with the same site/job. A request key deduplicates identical submissions; different input needs a new key. After a failure, diagnose the code before `resume --retry`.
- Review: inspect the exact draft artifact before approving its hash with `approve --action review-demo`; this is local fixture review, never a production approval. `demo` without `--pause-for-review` automatically reviews its own fixed fixture to demonstrate the full local state cycle.
- Backup/export: use CLI `backup`, `restore --backup <file> --workspace <new-dir>` and `export`; backups contain private data. Restore does not overwrite an existing database.

Do not assume Codex CLI has the browser/connectors of this chat. Future live workflows must probe the selected CMS-browser or hosting adapter and follow the existing authorization for the concrete target. Repository backup is separate from website deployment.

For a Codex-assisted content/media pilot, read `docs/CONTENT-EDITORIAL-STANDARDS.md` and `docs/MEDIA-STORAGE.md` before selecting images. Follow the pre-upload and post-save image checks there: contextual filename, plain-text alt and short caption, each at most eight words; full source/rights/processing records stay separate. Run the standalone `audit:content` preflight as documented in `docs/M2-M3-PILOT-LEARNINGS.md`; do not call this an automated live runner. Read back saved CMS content because sanitizers can change attributes and image URLs.

Link the image source directly on its short caption, count it in the article's outbound limit, and preserve required attribution in suitable metadata/private records. Do not create a separate public image-credit page by default.

Before any CMS content write, learn the website and content-type contract in `docs/WEBSITE-PRESENTATION-WORKFLOW.md`. Prepare body HTML plus separate metadata for a body editor; full-page HTML needs a compatible hosting adapter. Confirm the selected author instead of reusing the CMS login. Excerpts stay below 30 whitespace word units. Check the complete rendered page against an existing post, including desktop/mobile, linked category/author/tags, reading navigation, related posts, feedback and copy link. Run `audit:presentation` on recorded evidence; missing/unverified fields block its pass. This checker does not collect browser observations or authorize publishing. A 200 response or passing manuscript audit cannot stand in for full-page verification.

For cloud execution and phone review, read `docs/CLOUD-WORKFLOW.md` and `docs/connectors/CMS-HTTP.md`. Probe the actual environment/bridge; credentials and ignored local files are not inherited. The standalone CMS adapter supports draft/media/checkpoint only, never publish. Use current site taxonomy and at most five relevant tags; propose new labels separately. Pause at strategy and content/media reviews with the exact artifact/version/hash, and preserve the existing publication authorization boundary. Checkpoints written by the worker are not user-signed approvals.
