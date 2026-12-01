import test from 'node:test';
import assert from 'node:assert/strict';
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseCsv, readQueryPageRows, findQueryOverlap, AppError } from '../core-engine/dist/index.js';

const csv = [
  'Query,Page,Clicks,Impressions,CTR,Position',
  'chủ đề minh họa,https://example.com/a/,12,"1,200",1%,8.1',
  'chủ đề minh họa,https://example.com/b/,3,300,1%,15',
  'Chủ đề minh họa,https://example.com/b/,1,50,2%,14',
  'chủ đề minh họa,https://example.com/c/,0,4,0%,40',
  'câu hỏi khác,https://example.com/a/,5,90,5%,6',
  '"truy vấn, có dấu phẩy",https://example.com/d/,1,20,5%,9',
].join('\r\n');

test('parseCsv handles quotes, embedded commas, CRLF and BOM', () => {
  const rows = parseCsv('﻿a,b\r\n"x, y","say ""hi"""\n');
  assert.deepEqual(rows, [['a', 'b'], ['x, y', 'say "hi"']]);
  assert.throws(() => parseCsv('a,"b\n'), AppError);
});

test('readQueryPageRows maps English and Vietnamese GSC headers', () => {
  assert.equal(readQueryPageRows(csv).length, 6);
  const vi = readQueryPageRows('Truy vấn hàng đầu\tTrang\tSố lượt nhấp\tLượt hiển thị\nmẫu\thttps://example.com/\t2\t30\n');
  assert.deepEqual(vi, [{ query: 'mẫu', page: 'https://example.com/', clicks: 2, impressions: 30 }]);
  assert.throws(() => readQueryPageRows('Query,Clicks\nx,1\n'), (e) => e.code === 'DATA_COLUMNS_MISSING');
});

test('findQueryOverlap merges case variants and applies the impression floor', () => {
  const result = findQueryOverlap(readQueryPageRows(csv), 10);
  assert.equal(result.length, 1);
  const [c] = result;
  assert.equal(c.query, 'chủ đề minh họa');
  assert.deepEqual(c.pages.map(p => p.page), ['https://example.com/a/', 'https://example.com/b/']);
  assert.equal(c.pages[1].impressions, 350);
  assert.equal(c.totalImpressions, 1550);
  assert.equal(c.pages[0].impressionShare, 77.4);
  assert.equal(findQueryOverlap(readQueryPageRows(csv), 1).length, 1);
  assert.equal(findQueryOverlap(readQueryPageRows(csv), 0)[0].pages.length, 3);
});

test('data:gsc-overlap CLI prints candidates and fails clearly on bad input', () => {
  const dir = mkdtempSync(join(tmpdir(), 'sn-gsc-'));
  try {
    const root = fileURLToPath(new URL('../', import.meta.url));
    const good = join(dir, 'qp.csv'); writeFileSync(good, csv);
    const out = JSON.parse(execFileSync(process.execPath, [join(root, 'scripts/gsc-overlap.mjs'), good, '--min-impressions', '10'], { encoding: 'utf8' }));
    assert.equal(out.candidates, 1);
    const bad = join(dir, 'bad.csv'); writeFileSync(bad, 'Query,Clicks\nx,1\n');
    assert.throws(() => execFileSync(process.execPath, [join(root, 'scripts/gsc-overlap.mjs'), bad], { stdio: 'pipe' }));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
