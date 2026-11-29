import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { existsSync, lstatSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { AppError } from './errors.js';
export const SOURCE_ROOT = fileURLToPath(new URL('../../', import.meta.url));
export function isWithin(parent: string, child: string): boolean {
  const rel = relative(parent, child); return rel === '' || (!isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + sep));
}
function canonicalPath(path: string): string {
  const full = resolve(path); let ancestor = full; const suffix: string[] = [];
  while (!existsSync(ancestor)) { suffix.unshift(ancestor.slice(dirname(ancestor).length + 1)); ancestor = dirname(ancestor); }
  return resolve(realpathSync(ancestor), ...suffix);
}
export function workspacePath(override?: string): string {
  return canonicalPath(override ?? (process.env.SEONOMIE_WORKSPACE || join(homedir(), '.local', 'share', 'seonomie')));
}
export function assertPrivateLocation(path: string): void {
  if (isWithin(realpathSync(SOURCE_ROOT), canonicalPath(path))) throw new AppError('UNSAFE_WORKSPACE', 'Runtime workspace phải nằm ngoài source của công cụ.');
  let current = path;
  while (true) {
    if (existsSync(join(current, '.git'))) {
      const result = spawnSync('git', ['-C', current, 'check-ignore', '--quiet', '--', path], { encoding: 'utf8' });
      if (result.status !== 0) throw new AppError('UNSAFE_WORKSPACE', 'Workspace nằm trong Git repository và chưa được ignore.');
      break;
    }
    const parent = dirname(current); if (parent === current) break; current = parent;
  }
}
export function initializeWorkspace(path: string): void {
  assertPrivateLocation(path);
  mkdirSync(path, { recursive: true, mode: 0o700 });
  for (const dir of ['state', 'backups', 'exports']) {
    const target = join(path, dir);
    if (existsSync(target) && (lstatSync(target).isSymbolicLink() || !lstatSync(target).isDirectory())) throw new AppError('UNSAFE_WORKSPACE', 'Workspace chứa đường dẫn không an toàn.');
    mkdirSync(target, { recursive: true, mode: 0o700 });
  }
  if (!existsSync(join(path, '.gitignore'))) writeFileSync(join(path, '.gitignore'), '*\n', { mode: 0o600, flag: 'wx' });
}
