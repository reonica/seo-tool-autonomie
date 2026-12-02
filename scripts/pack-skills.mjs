#!/usr/bin/env node
// Package each skill as a zip for upload to claude.ai (Settings → Capabilities → Skills).
// The zip holds one folder named after the skill, with SKILL.md and references/.
// Claude Code-only frontmatter keys (user-invocable, argument-hint) are removed from the packaged copy.
// Usage: node scripts/pack-skills.mjs [outDir]   (default: dist/claude-ai-skills)
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(process.argv[2] ?? join(root, 'dist', 'claude-ai-skills'));
const stage = join(out, '.stage');
const CODE_ONLY_KEYS = /^(user-invocable|argument-hint):.*\n/gm;

export function portableSkillMd(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (!match) throw new Error('SKILL.md has no frontmatter');
  return `---\n${(match[1] + '\n').replace(CODE_ONLY_KEYS, '').trimEnd()}\n---\n${text.slice(match[0].length)}`;
}

rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });
const skills = readdirSync(join(root, 'skills'), { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort();
for (const skill of skills) {
  const src = join(root, 'skills', skill);
  const dst = join(stage, skill);
  cpSync(src, dst, { recursive: true });
  writeFileSync(join(dst, 'SKILL.md'), portableSkillMd(readFileSync(join(src, 'SKILL.md'), 'utf8')));
  const zip = join(out, `${skill}.zip`);
  if (existsSync(zip)) rmSync(zip);
  execFileSync('zip', ['-qrX', zip, skill], { cwd: stage });
  console.log(`${skill}.zip`);
}
rmSync(stage, { recursive: true, force: true });
console.log(`Đã đóng gói ${skills.length} skill vào ${out}`);
