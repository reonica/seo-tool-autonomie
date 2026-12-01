import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { auditEditorial } from '../core-engine/dist/index.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const skillsDir = join(root, 'skills');
const skills = readdirSync(skillsDir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => d.name);
const shared = readdirSync(join(root, 'shared', 'references')).filter(f => f.endsWith('.md'));

function frontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(match, 'missing frontmatter');
  return match[1];
}

test('every skill has valid frontmatter whose name matches its folder', () => {
  assert.ok(skills.length >= 6);
  for (const skill of skills) {
    const fm = frontmatter(readFileSync(join(skillsDir, skill, 'SKILL.md'), 'utf8'));
    assert.equal(fm.match(/^name: (.+)$/m)?.[1], skill);
    assert.match(fm, /^description: >-\n {2}\S/m, `${skill} description`);
    assert.match(fm, /^license: MIT$/m, `${skill} license`);
  }
});

test('each skill folder is self-contained: shared references copied and only local files referenced', () => {
  for (const skill of skills) {
    const dir = join(skillsDir, skill);
    for (const name of shared) assert.ok(existsSync(join(dir, 'references', name)), `${skill} missing references/${name}`);
    const text = readFileSync(join(dir, 'SKILL.md'), 'utf8');
    assert.doesNotMatch(text, /`(?:\.\.\/|docs\/|shared\/)/, `${skill} points outside its folder`);
    for (const ref of text.matchAll(/`references\/([^`]+)`/g)) assert.ok(existsSync(join(dir, 'references', ref[1])), `${skill}: references/${ref[1]}`);
  }
});

test('copied references match shared sources', () => {
  execFileSync(process.execPath, [join(root, 'scripts', 'sync-skill-references.mjs'), '--check'], { stdio: 'pipe' });
});

test('skills referenced by name exist in the bundle', () => {
  const known = new Set(skills);
  const planned = new Set(['seonomie-seo-plan', 'seonomie-onpage-audit', 'seonomie-content-audit']);
  for (const skill of skills) {
    for (const file of [join(skillsDir, skill, 'SKILL.md'), ...shared.map(n => join(skillsDir, skill, 'references', n))]) {
      for (const m of readFileSync(file, 'utf8').matchAll(/`(seonomie(?:-[a-z]+)+)`/g)) {
        assert.ok(known.has(m[1]) || planned.has(m[1]), `${file} names unknown skill ${m[1]}`);
      }
    }
  }
});

test('a policy with only domain and keywords uses the default editorial standard', () => {
  const words = Array.from({ length: 1499 }, () => 'chữ').join(' ');
  const report = auditEditorial(`# Tiêu đề\n\n${words}\n`, { domain: 'https://example.com', primaryKeyword: 'mẫu thử', secondaryKeywords: ['nội dung khác'] });
  assert.equal(report.status, 'FAIL');
  assert.ok(report.findings.some(f => /WORD|LENGTH/i.test(f.code)), JSON.stringify(report.findings.map(f => f.code)));
});
