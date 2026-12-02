#!/usr/bin/env node
// Build an installable skills-only marketplace; never copy the repository working tree.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, lstatSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const out = resolve(process.argv[2] ?? join(root, 'dist', 'openai-plugin-marketplace'));
const bundle = join(out, 'plugins', 'seonomie');
// Accept a fresh/previously generated output only, never delete an arbitrary directory.
const marker = join(out, '.seonomie-generated');
if (existsSync(out)) {
  if (lstatSync(out).isSymbolicLink() || !existsSync(marker)) throw new Error('Output must be new or a SeoNomie-generated marketplace');
  rmSync(out, { recursive: true });
}
mkdirSync(bundle, { recursive: true });
writeFileSync(marker, 'Generated SeoNomie skills-only marketplace\n');
function copyMarkdownTree(src, dst) {
  mkdirSync(dst, { recursive: true });
  for (const item of readdirSync(src, { withFileTypes: true })) {
    if (item.name === '.DS_Store') continue;
    if (item.isSymbolicLink()) throw new Error('Symlinks are not allowed in plugin resources');
    const from = join(src, item.name), to = join(dst, item.name);
    if (item.isDirectory()) copyMarkdownTree(from, to);
    else if (item.isFile() && item.name.endsWith('.md')) copyFileSync(from, to);
    else throw new Error(`Unexpected skill resource: ${item.name}; review the package allowlist first`);
  }
}
const portable = JSON.parse(readFileSync(join(root, 'plugin.json'), 'utf8'));
const claude = JSON.parse(readFileSync(join(root, '.claude-plugin', 'plugin.json'), 'utf8'));
for (const key of ['name', 'version']) if (portable[key] !== claude[key]) throw new Error(`Manifest mismatch: ${key}`);
copyFileSync(join(root, 'plugin.json'), join(bundle, 'plugin.json'));
copyFileSync(join(root, 'LICENSE'), join(bundle, 'LICENSE'));
copyMarkdownTree(join(root, 'skills'), join(bundle, 'skills'));
const marketplace = JSON.parse(readFileSync(join(root, '.agents', 'plugins', 'marketplace.json'), 'utf8'));
marketplace.plugins[0].source.path = './plugins/seonomie';
mkdirSync(join(out, '.agents', 'plugins'), { recursive: true });
writeFileSync(join(out, '.agents', 'plugins', 'marketplace.json'), JSON.stringify(marketplace, null, 2) + '\n');
console.log(`Packaged ${readdirSync(join(bundle, 'skills')).length} skills; no CLI, credentials, runtime, node_modules or private workspace included.`);
console.log(out);
