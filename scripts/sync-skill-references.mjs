#!/usr/bin/env node
// Copy shared/references/*.md into skills/<skill>/references/ so each skill folder works when copied alone.
// Usage: node scripts/sync-skill-references.mjs [--check]
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const sharedDir = join(root, 'shared', 'references');
const skillsDir = join(root, 'skills');
const check = process.argv.includes('--check');

export function expectedCopy(name, text) {
  return `<!-- Sinh tự động từ shared/references/${name}. Sửa bản gốc rồi chạy: npm run skills:sync -->\n\n${text}`;
}

const shared = readdirSync(sharedDir).filter(f => f.endsWith('.md')).sort();
const stale = [];
for (const skill of readdirSync(skillsDir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name).sort()) {
  const target = join(skillsDir, skill, 'references');
  for (const name of shared) {
    const want = expectedCopy(name, readFileSync(join(sharedDir, name), 'utf8'));
    const file = join(target, name);
    const have = existsSync(file) ? readFileSync(file, 'utf8') : null;
    if (have === want) continue;
    if (check) { stale.push(`skills/${skill}/references/${name}`); continue; }
    mkdirSync(target, { recursive: true });
    writeFileSync(file, want);
    console.log(`Đã cập nhật skills/${skill}/references/${name}`);
  }
}
if (check && stale.length) {
  console.error(`Bản sao references lệch bản gốc:\n${stale.join('\n')}\nChạy: npm run skills:sync`);
  process.exitCode = 1;
} else if (check) console.log(`References khớp bản gốc (${shared.length} file chung).`);
