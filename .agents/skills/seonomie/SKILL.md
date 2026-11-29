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
