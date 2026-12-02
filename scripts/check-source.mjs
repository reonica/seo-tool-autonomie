import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const allowedDirs = new Set(['.agents', '.claude-plugin', '.github', 'shared', 'skills', 'config', 'core-engine', 'extensions', 'scripts', 'tests', 'docs']);
const allowedFiles = new Set(['plugin.json', 'README.md', 'LICENSE', 'AGENTS.md', 'CHANGELOG.md', 'SECURITY.md', 'CONTRIBUTING.md', '.gitignore', '.env.example',
  '.nvmrc', 'package.json', 'package-lock.json', 'tsconfig.json', 'tsconfig.base.json', 'project_handover.md']);
const excluded = new Set(['node_modules', 'dist', 'coverage', 'private-workspace', '.git']);
const files = [];
function walk(dir, top = false) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;
    if (top && !(entry.isDirectory() ? allowedDirs.has(entry.name) : allowedFiles.has(entry.name))) continue;
    const path = join(dir, entry.name); const rel = relative(root, path);
    if (entry.isSymbolicLink()) throw new Error(`Source symlink is not allowed: ${rel}`);
    if (entry.isDirectory()) walk(path);
    else {
      if (/\.(sqlite|db|pem|key|p12|log)(-|$)/i.test(entry.name) || (entry.name.startsWith('.env') && entry.name !== '.env.example')) throw new Error(`Private file in source allowlist: ${rel}`);
      const text = readFileSync(path, 'utf8');
      if (/\/Users\/[^/\s]+\//.test(text) || /(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})/.test(text)) throw new Error(`Possible private source content: ${rel}`);
      files.push(rel);
    }
  }
}
walk(root, true);
// This is a source-selection check, not a complete secret scanner or a release package.
if (process.argv.includes('--json')) console.log(JSON.stringify({ files: files.sort(), privateWorkspaceIncluded: false }, null, 2));
else console.log(`Source allowlist: ${files.length} files; no runtime/private-workspace files selected.`);
