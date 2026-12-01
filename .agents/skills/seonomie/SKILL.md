---
name: seonomie
description: >-
  Operate SeoNomie inside the seo-tool-autonomie repository: route a Vietnamese
  SEO content order (keyword research, writing, media, publishing, presentation
  check) and run the local CLI. Entry point for Codex; the skills live in skills/.
---

# SeoNomie (Codex entry)

The maintained skills are in `skills/` at the repository root; this file only routes Codex there so both agents use one source.

1. Read `skills/seonomie/SKILL.md` first: it holds the order flow, the three user approval gates and the M1 CLI commands.
2. Then read the skill for the task: `skills/seonomie-seo-plan`, `skills/seonomie-keyword-research`, `skills/seonomie-content-write`, `skills/seonomie-onpage-audit`, `skills/seonomie-content-audit`, `skills/seonomie-offpage`, `skills/seonomie-media`, `skills/seonomie-publish`, `skills/seonomie-presentation`. Each works on its own with whatever input the user has; shared rules are in each skill's `references/`.

Do not assume Codex has the browser or connectors of a chat session. Probe the real CMS/bridge before claiming a capability, keep credentials out of commands and Git, and never treat `review-demo` as a production approval.
