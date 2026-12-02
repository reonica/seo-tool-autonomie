import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
test('OpenAI package retains shared skill resources and excludes the private working tree', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'seonomie-openai-'));
  const out = join(tmp, 'marketplace');
  try {
    execFileSync(process.execPath, [join(root, 'scripts/pack-openai-plugin.mjs'), out]);
    const catalog = JSON.parse(readFileSync(join(out, '.agents/plugins/marketplace.json')));
    const bundle = join(out, catalog.plugins[0].source.path);
    assert.deepEqual(readdirSync(bundle).sort(), ['LICENSE', 'plugin.json', 'skills']);
    const manifest = JSON.parse(readFileSync(join(bundle, 'plugin.json')));
    const claude = JSON.parse(readFileSync(join(root, '.claude-plugin/plugin.json')));
    assert.equal(manifest.name, claude.name);
    assert.equal(manifest.version, claude.version);
    function compare(src, dst) {
      const names = readdirSync(src, { withFileTypes: true }).filter(e => e.name !== '.DS_Store');
      assert.deepEqual(readdirSync(dst).sort(), names.map(e => e.name).sort());
      for (const e of names) {
        if (e.isDirectory()) compare(join(src, e.name), join(dst, e.name));
        else assert.deepEqual(readFileSync(join(src, e.name)), readFileSync(join(dst, e.name)));
      }
    }
    compare(join(root, 'skills'), join(bundle, 'skills'));
    execFileSync(process.execPath, [join(root, 'scripts/pack-openai-plugin.mjs'), out]);
    assert.throws(() => execFileSync(process.execPath, [join(root, 'scripts/pack-openai-plugin.mjs'), root], { stdio: 'pipe' }), /Command failed/);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
});
