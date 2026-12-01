---
name: seonomie
description: >-
  Operate SeoNomie inside the seo-tool-autonomie repository: route a Vietnamese
  SEO content order (keyword review, editorial, media, CMS bridge, presentation
  check) and run the local CLI. Entry point for Codex; the skills live in skills/.
---

# SeoNomie (Codex entry)

The maintained skills are in `skills/` at the repository root; this file only routes Codex there so both agents use one source.

1. Read `skills/seonomie/SKILL.md` first: it holds the order flow, the three user approval gates and the M1 CLI commands.
2. Then read the step's skill: `skills/seonomie-keyword-review`, `skills/seonomie-editorial`, `skills/seonomie-media`, `skills/seonomie-presentation`, `skills/seonomie-cms-bridge`.

Do not assume Codex has the browser or connectors of a chat session. Probe the real CMS/bridge before claiming a capability, keep credentials out of commands and Git, and never treat `review-demo` as a production approval.
