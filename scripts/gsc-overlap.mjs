#!/usr/bin/env node
// List Search Console queries where two or more pages share impressions (cannibalization candidates).
// Usage: npm run data:gsc-overlap -- <query-page.csv> [--min-impressions 10]
import { readFileSync, statSync } from 'node:fs';
import { readQueryPageRows, findQueryOverlap } from '../core-engine/dist/data/gsc.js';
try {
  const args = process.argv.slice(2);
  const file = args.find(a => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--min-impressions');
  const flag = args.indexOf('--min-impressions');
  const min = flag === -1 ? 10 : Number(args[flag + 1]);
  if (!file || statSync(file).size > 50_000_000) throw Error('arguments');
  const rows = readQueryPageRows(readFileSync(file, 'utf8'));
  const candidates = findQueryOverlap(rows, min);
  process.stdout.write(JSON.stringify({
    source: 'Google Search Console query-page export', rows: rows.length, minImpressions: min,
    candidates: candidates.length,
    note: 'Ứng viên trùng chủ đề. Đọc nội dung các trang trước khi kết luận hoặc đề xuất gộp.',
    overlaps: candidates,
  }, null, 2) + '\n');
} catch (error) {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : 'DATA_INPUT_INVALID';
  process.stderr.write(`${code}: Dùng npm run data:gsc-overlap -- <query-page.csv> [--min-impressions 10]. File cần cột truy vấn, trang, click, lượt hiển thị.\n`);
  process.exitCode = 1;
}
