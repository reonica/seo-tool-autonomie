import { AppError } from '../errors.js';

export interface QueryPageRow { query: string; page: string; clicks: number; impressions: number }
export interface OverlapPage { page: string; clicks: number; impressions: number; impressionShare: number }
export interface OverlapCandidate { query: string; totalImpressions: number; totalClicks: number; pages: OverlapPage[] }

const MAX_BYTES = 50_000_000;
const COLUMNS: Record<keyof QueryPageRow, string[]> = {
  query: ['query', 'queries', 'top queries', 'search query', 'truy vấn', 'truy vấn hàng đầu', 'cụm từ tìm kiếm'],
  page: ['page', 'pages', 'top pages', 'landing page', 'url', 'trang', 'trang hàng đầu'],
  clicks: ['clicks', 'click', 'số lượt nhấp', 'lượt nhấp'],
  impressions: ['impressions', 'lượt hiển thị', 'số lượt hiển thị'],
};

/** RFC 4180-style CSV (quoted fields, doubled quotes, CRLF). Also accepts tab-separated input. */
export function parseCsv(text: string): string[][] {
  if (typeof text !== 'string' || Buffer.byteLength(text) > MAX_BYTES) throw new AppError('DATA_INPUT_INVALID', 'File dữ liệu không hợp lệ hoặc quá lớn.');
  const source = text.replace(/^﻿/, '');
  const firstLine = source.slice(0, source.indexOf('\n') === -1 ? undefined : source.indexOf('\n'));
  const sep = firstLine.split('\t').length > firstLine.split(',').length ? '\t' : ',';
  const rows: string[][] = []; let row: string[] = []; let field = ''; let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const c = source[i]!;
    if (quoted) {
      if (c === '"' && source[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"' && field === '') quoted = true;
    else if (c === sep) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && source[i + 1] === '\n') i++;
      row.push(field); field = ''; if (row.some(v => v !== '')) rows.push(row); row = [];
    } else field += c;
  }
  if (quoted) throw new AppError('DATA_INPUT_INVALID', 'CSV có dấu ngoặc kép chưa đóng.');
  row.push(field); if (row.some(v => v !== '')) rows.push(row);
  return rows;
}

function toNumber(value: string): number {
  const cleaned = value.trim().replace(/\s/g, '');
  if (!cleaned) return 0;
  // Accept 1,234 / 1.234 thousands separators; GSC exports clicks and impressions as integers.
  const n = Number(cleaned.replace(/[.,](?=\d{3}(?:\D|$))/g, ''));
  if (!Number.isFinite(n) || n < 0) throw new AppError('DATA_INPUT_INVALID', 'Cột click hoặc lượt hiển thị có giá trị không phải số.');
  return n;
}

export function readQueryPageRows(csv: string): QueryPageRow[] {
  const [header, ...body] = parseCsv(csv);
  if (!header) throw new AppError('DATA_INPUT_INVALID', 'File không có dòng tiêu đề.');
  const names = header.map(h => h.trim().toLowerCase());
  const index = {} as Record<keyof QueryPageRow, number>;
  for (const key of Object.keys(COLUMNS) as (keyof QueryPageRow)[]) {
    const at = names.findIndex(n => COLUMNS[key].includes(n));
    if (at === -1) throw new AppError('DATA_COLUMNS_MISSING', `Thiếu cột ${key}. Cần bảng có đủ truy vấn, trang, click, lượt hiển thị.`);
    index[key] = at;
  }
  return body.map(cells => ({
    query: (cells[index.query] ?? '').trim(), page: (cells[index.page] ?? '').trim(),
    clicks: toNumber(cells[index.clicks] ?? ''), impressions: toNumber(cells[index.impressions] ?? ''),
  })).filter(r => r.query && r.page);
}

/** Queries where two or more pages each reach the impression floor. Candidates only: content must be read before merging. */
export function findQueryOverlap(rows: QueryPageRow[], minImpressions = 10): OverlapCandidate[] {
  if (!Number.isFinite(minImpressions) || minImpressions < 0) throw new AppError('DATA_INPUT_INVALID', 'Ngưỡng lượt hiển thị không hợp lệ.');
  const byQuery = new Map<string, Map<string, { clicks: number; impressions: number }>>();
  for (const r of rows) {
    const key = r.query.normalize('NFC').toLowerCase();
    const pages = byQuery.get(key) ?? new Map(); byQuery.set(key, pages);
    const p = pages.get(r.page) ?? { clicks: 0, impressions: 0 };
    p.clicks += r.clicks; p.impressions += r.impressions; pages.set(r.page, p);
  }
  const result: OverlapCandidate[] = [];
  for (const [query, pages] of byQuery) {
    const qualifying = [...pages].filter(([, v]) => v.impressions >= minImpressions);
    if (qualifying.length < 2) continue;
    const totalImpressions = qualifying.reduce((s, [, v]) => s + v.impressions, 0);
    const totalClicks = qualifying.reduce((s, [, v]) => s + v.clicks, 0);
    result.push({ query, totalImpressions, totalClicks, pages: qualifying
      .map(([page, v]) => ({ page, clicks: v.clicks, impressions: v.impressions, impressionShare: totalImpressions ? Math.round(v.impressions / totalImpressions * 1000) / 10 : 0 }))
      .sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions) });
  }
  return result.sort((a, b) => b.totalImpressions - a.totalImpressions);
}
