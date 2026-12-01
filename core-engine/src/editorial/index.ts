import { hash } from '../hash.js';
import { AppError } from '../errors.js';

export interface EditorialPolicy {
  domain: string;
  primaryKeyword: string;
  secondaryKeywords: string[];
  minimumWordUnits?: number;
  maxOutboundLinks?: number;
  maxImageAltWords?: number;
  maxImageFilenameWords?: number;
  maxImageCaptionWords?: number;
  densityPercentPerGroup?: number;
}
export interface EditorialFinding { code: string; severity: 'error' | 'review'; message: string }
export interface InlineReference { label: string; destination: string; image: boolean; start: number; end: number }

/** Inline links/images only. Balanced URL parentheses are supported; no network calls. */
export function inlineReferences(source: string): InlineReference[] {
  const result: InlineReference[] = [];
  for (let i = 0; i < source.length; i++) {
    const image = source[i] === '!' && source[i + 1] === '[';
    if ((!image && source[i] !== '[') || (i > 0 && source[i - 1] === '\\')) continue;
    const begin = i + (image ? 2 : 1); let close = begin;
    while (close < source.length && (source[close] !== ']' || source[close - 1] === '\\')) close++;
    if (source.slice(close, close + 2) !== '](') continue;
    let depth = 1; let end = close + 2;
    for (; end < source.length && depth; end++) {
      if (source[end - 1] === '\\') continue;
      if (source[end] === '(') depth++;
      else if (source[end] === ')') depth--;
    }
    if (depth) continue;
    result.push({ label: source.slice(begin, close), destination: source.slice(close + 2, end - 1), image, start: i, end });
    i = end - 1;
  }
  return result;
}
/** Captions in the supported subset are italic blocks immediately after a standalone image. */
function mediaBlocks(source: string): { content: string[]; captions: string[] } {
  let afterImage = false;
  const captions: string[] = [];
  const blocks = source.replace(/\r\n?/g, '\n').split(/\n\s*\n/).filter(block => {
    const refs = inlineReferences(block.trim());
    const isImage = refs.length === 1 && refs[0]!.image && refs[0]!.start === 0 && refs[0]!.end === block.trim().length;
    if (isImage) { afterImage = true; return false; }
    if (afterImage && /^\*[^*][\s\S]*\*$/.test(block.trim())) { captions.push(block.trim()); afterImage = false; return false; }
    afterImage = false; return true;
  });
  return { content: blocks, captions };
}
export function visibleMarkdown(source: string): string {
  return mediaBlocks(source).content.map(block => {
    const refs = inlineReferences(block); let cursor = 0; let plain = '';
    for (const ref of refs) { plain += block.slice(cursor, ref.start) + (ref.image ? '' : ref.label); cursor = ref.end; }
    return (plain + block.slice(cursor)).replace(/^[ \t]*\|?[-: |]+\|?[ \t]*$/gm, '').replace(/[#*|_]/g, ' ');
  }).join('\n\n');
}
export function wordUnits(text: string): number { return text.split(/\s+/u).filter(x => /[\p{L}\p{N}_]/u.test(x)).length; }
function canonicalHost(url: URL): string { return url.hostname.toLowerCase().replace(/^www\./, ''); }
function roman(n: number): string {
  const values: [number, string][] = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
  let text = ''; for (const [value, label] of values) while (n >= value) { text += label; n -= value; } return text;
}
function occurrences(text: string, phrase: string): number {
  let count = 0; let offset = 0;
  while (offset < text.length) {
    const at = text.indexOf(phrase, offset); if (at === -1) break;
    const before = at ? text[at - 1]! : ''; const after = text[at + phrase.length] ?? '';
    if (!/[\p{L}\p{N}_]/u.test(before) && !/[\p{L}\p{N}_]/u.test(after)) count++;
    offset = at + phrase.length;
  }
  return count;
}
export function auditEditorial(markdown: string, policy: EditorialPolicy) {
  if (typeof markdown !== 'string' || Buffer.byteLength(markdown) > 2_000_000 || !policy || !Array.isArray(policy.secondaryKeywords)) {
    throw new AppError('EDITORIAL_INPUT_INVALID', 'Nội dung hoặc cấu hình kiểm tra không hợp lệ.');
  }
  const allowed = new Set(['domain','primaryKeyword','secondaryKeywords','minimumWordUnits','maxOutboundLinks','maxImageAltWords','maxImageFilenameWords','maxImageCaptionWords','densityPercentPerGroup']);
  if (Object.keys(policy).some(key => !allowed.has(key))) throw new AppError('EDITORIAL_POLICY_INVALID', 'Cấu hình có trường chưa được hỗ trợ.');
  let base: URL;
  try { base = new URL(policy.domain); } catch { throw new AppError('EDITORIAL_POLICY_INVALID', 'Cần domain HTTP(S) hợp lệ.'); }
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password) throw new AppError('EDITORIAL_POLICY_INVALID', 'Cần domain HTTP(S) hợp lệ.');
  const keys = [policy.primaryKeyword, ...policy.secondaryKeywords];
  if (!policy.secondaryKeywords.length || keys.some(k => typeof k !== 'string' || !k.trim() || k !== k.trim())) throw new AppError('EDITORIAL_POLICY_INVALID', 'Cần từ khóa chính và nhóm từ khóa phụ hợp lệ.');
  const normalized = keys.map(k => k.normalize('NFC').toLowerCase());
  if (normalized.some((k, i) => normalized.some((other, j) => i !== j && other.includes(k)))) throw new AppError('EDITORIAL_KEYWORDS_OVERLAP', 'Các cụm từ khóa không được lồng hoặc trùng nhau khi đo riêng từng nhóm.');
  const limits = { minimum: policy.minimumWordUnits ?? 1500, outbound: policy.maxOutboundLinks ?? 3,
    alt: policy.maxImageAltWords ?? 8, filename: policy.maxImageFilenameWords ?? 8, caption: policy.maxImageCaptionWords ?? 8, density: policy.densityPercentPerGroup ?? 0.5 };
  if (![limits.minimum, limits.outbound, limits.alt, limits.filename, limits.caption].every(n => Number.isSafeInteger(n) && n >= 0) || !Number.isFinite(limits.density) || limits.density <= 0 || limits.density > 100) {
    throw new AppError('EDITORIAL_POLICY_INVALID', 'Giới hạn kiểm tra không hợp lệ.');
  }
  const findings: EditorialFinding[] = [];
  const error = (code: string, message: string): void => { findings.push({ code, severity: 'error', message }); };
  const review = (code: string, message: string): void => { findings.push({ code, severity: 'review', message }); };
  if (markdown.normalize('NFC') !== markdown) error('UNICODE_NOT_NFC', 'Chuẩn hóa Unicode NFC trước khi bàn giao.');
  // Unsupported syntax is reported, never silently treated as a successful full Markdown parse.
  const unsupported = /```|~~~|^\s*\[[^\]]+\]:|\]\[[^\]]*\]|<\/?[A-Za-z][^>]*>/m.test(markdown);
  if (unsupported) review('MARKDOWN_REQUIRES_REVIEW', 'Có code block, HTML hoặc reference link ngoài tập Markdown của bộ kiểm tra này.');
  const source = markdown.replace(/^(```|~~~)[\s\S]*?^\1[^\n]*$/gm, '');
  const headings = [...source.matchAll(/^(#{1,6}) (.+)$/gm)].map(m => ({ level: m[1]!.length, text: m[2]!.trim(), offset: m.index }));
  if (headings.filter(h => h.level === 1).length !== 1) error('H1_COUNT', 'Bài cần đúng một H1.');
  let previous = 0; let h2 = 0; let h3 = 0; let h4 = 0;
  for (const heading of headings) {
    if (heading.level > 4) error('HEADING_TOO_DEEP', 'Heading tối đa H4.');
    if (heading.level > previous + 1) error('HEADING_LEVEL_SKIP', 'Không nhảy cấp heading.');
    if (/\*\*|__|<\/?(?:strong|b)\b/i.test(heading.text)) error('HEADING_MANUAL_BOLD', 'Title và heading giữ định dạng website, không thêm bold thủ công.');
    if (heading.level === 2) { h2++; h3 = 0; h4 = 0; if (!heading.text.startsWith(roman(h2) + '. ')) error('H2_NUMBERING', 'H2 dùng dãy số La Mã.'); }
    if (heading.level === 3) { h3++; h4 = 0; if (!heading.text.startsWith(h3 + '. ')) error('H3_NUMBERING', 'H3 đánh số và bắt đầu lại trong từng H2.'); }
    if (heading.level === 4) { h4++; if (h4 > 26 || !heading.text.startsWith(String.fromCharCode(96 + h4) + '. ')) error('H4_NUMBERING', 'H4 dùng chữ cái trong từng H3.'); }
    previous = heading.level;
  }
  const faq = headings.find(h => h.level === 2 && /câu hỏi thường gặp|\bfaq\b/i.test(h.text));
  const conclusion = headings.find(h => h.level === 2 && /kết luận/i.test(h.text));
  if (!faq || !conclusion || conclusion.offset > faq.offset) error('CONCLUSION_BEFORE_FAQ', 'Cần kết luận trước FAQ.');
  const visible = visibleMarkdown(source); const units = wordUnits(visible);
  if (units < limits.minimum) error('MINIMUM_WORD_UNITS', 'Nội dung chưa đạt độ dài theo phép đếm đã chọn.');
  const counts = normalized.map(k => occurrences(visible.normalize('NFC').toLowerCase(), k));
  const primaryCount = counts[0]!; const secondaryCount = counts.slice(1).reduce((a,b) => a+b, 0);
  const nearest = Math.round(units * limits.density / 100);
  if (primaryCount !== nearest || secondaryCount !== nearest) error('KEYWORD_DENSITY', 'Số lần từ khóa chính/tổng phụ chưa gần nhất với mật độ mục tiêu.');
  const refs = inlineReferences(source); let internal = 0; let outbound = 0; let faqInternal = 0; let faqOutbound = 0;
  const images = refs.filter(r => r.image);
  if (images.length > 3) error('IMAGE_LIMIT', 'Bài có tối đa ba ảnh.');
  for (const caption of mediaBlocks(source).captions) {
    if (wordUnits(visibleMarkdown(caption)) > limits.caption) error('IMAGE_CAPTION_LENGTH', 'Chú thích ảnh cần cụm ngắn đúng bối cảnh, tối đa số từ đã chọn; giữ hồ sơ nguồn riêng.');
  }
  for (const ref of refs) {
    let url: URL;
    try { url = new URL(ref.destination, base); } catch { error('REFERENCE_URL_INVALID', 'Có URL không hợp lệ; kiểm tra file đầu vào.'); continue; }
    if (!['https:', 'http:', 'mailto:', 'tel:'].includes(url.protocol) || url.username || url.password) { error('REFERENCE_URL_UNSAFE', 'Có giao thức hoặc thông tin đăng nhập không phù hợp trong URL.'); continue; }
    if (ref.image) {
      if (!ref.label.trim() || wordUnits(ref.label) > limits.alt) error('IMAGE_ALT_LENGTH', 'Alt ảnh cần cụm ngắn có nghĩa, trong giới hạn đã chọn.');
      let filename = ''; try { filename = decodeURIComponent(url.pathname.split('/').at(-1) ?? ''); } catch { error('IMAGE_FILENAME_INVALID', 'Tên file ảnh không hợp lệ.'); }
      if (filename.replace(/\.[^.]+$/, '').split('-').filter(Boolean).length > limits.filename) error('IMAGE_FILENAME_LENGTH', 'Tên file ảnh vượt số từ cho phép.');
    } else if (['http:', 'https:'].includes(url.protocol)) {
      const isInternal = canonicalHost(url) === canonicalHost(base);
      // Relative credit/TOC links are utility links, counted separately from site content links.
      if (/^https?:/i.test(ref.destination)) {
        if (isInternal) internal++; else outbound++;
        if (faq && ref.start > faq.offset) { if (isInternal) faqInternal++; else faqOutbound++; }
      }
    }
  }
  if (outbound > limits.outbound) error('OUTBOUND_LIMIT', 'Bài vượt giới hạn outbound link.');
  if (!faqInternal) error('FAQ_INTERNAL_LINK', 'FAQ cần ít nhất một internal link theo ngữ cảnh.');
  for (const paragraph of source.split(/\n\s*\n/)) {
    const links = inlineReferences(paragraph).filter(r => !r.image);
    if (links.length && /^\s*(?:\[[^\]]+\]\([^\n]+\)[\s.,;]*)+\s*$/.test(paragraph)) review('ISOLATED_LINK', 'Đặt link vào câu hoặc thêm lời dẫn đọc tiếp.');
    if (/\.\s+\[(?:Nguồn|Hồ sơ|Giới thiệu|Trưng bày)[^\]]*\]\([^\n]+\)\.?\s*$/i.test(paragraph)) review('SOURCE_LINK_AT_TAIL', 'Nhúng nguồn vào anchor trong câu thay cho nhãn rời cuối đoạn.');
  }
  return { schemaVersion: 1, kind: 'editorial-preflight', inputHash: hash(markdown), policyHash: hash(policy),
    status: findings.some(f => f.severity === 'error') ? 'FAIL' : findings.length ? 'REVIEW_REQUIRED' : 'STRUCTURAL_PASS',
    metrics: { wordUnits: units, h1: headings.filter(h => h.level === 1).length, h2: h2,
      h3: headings.filter(h => h.level === 3).length, images: images.length, internalLinks: internal, outboundLinks: outbound, faqInternalLinks: faqInternal, faqOutboundLinks: faqOutbound,
      primaryOccurrences: primaryCount, secondaryOccurrences: secondaryCount,
      primaryDensityPercent: units ? primaryCount / units * 100 : 0, secondaryDensityPercent: units ? secondaryCount / units * 100 : 0 },
    findings, notAssessed: ['historicalAccuracy', 'naturalVietnameseQuality', 'liveLinks', 'cssTypography', 'copyright', 'cmsInventory', 'publication'],
    note: 'Kiểm tra cấu trúc Markdown theo quy ước; không thay thế biên tập, kiểm nguồn hoặc phê duyệt xuất bản.' };
}

/** This classifies locators, not their rights, availability or long-term stability. */
export function classifyMediaUrl(value: string) {
  let url: URL;
  try { url = new URL(value); } catch { return { kind: 'local-or-invalid', embedVerified: false }; }
  if (url.protocol !== 'https:' || url.username || url.password) return { kind: 'unsafe-or-non-https', embedVerified: false };
  const host = canonicalHost(url); const under = (domain: string): boolean => host === domain || host.endsWith('.' + domain);
  if (under('pinterest.com') || host === 'pin.it') return { kind: 'pinterest-page', embedVerified: false };
  if (under('icloud.com')) return { kind: 'icloud-share-page', embedVerified: false };
  if (under('pinimg.com')) return { kind: 'pinterest-image-candidate', embedVerified: false };
  if (under('icloud-content.com')) return { kind: 'icloud-image-candidate', embedVerified: false };
  return { kind: 'remote-url-candidate', embedVerified: false };
}

/** Taxonomy is a dated site inventory, not a fixed global list of SEO keywords. */
export function auditTags(selected: string[], inventory: string[]) {
  const valid = (items: unknown): items is string[] => Array.isArray(items) && items.length <= 5000 && items.every(t => typeof t === 'string' && t.trim().length > 0 && t.length <= 200);
  if (!valid(selected) || !valid(inventory)) throw new AppError('TAGS_INPUT_INVALID', 'Cần danh sách tag và inventory hợp lệ.');
  const normalize = (tag: string): string => tag.normalize('NFC').trim().replace(/\s+/gu,' ').toLocaleLowerCase('vi-VN');
  const known = new Map(inventory.map(tag => [normalize(tag),tag]));
  const findings: EditorialFinding[] = [];
  if (selected.length > 5) findings.push({code:'TAG_LIMIT',severity:'error',message:'Mỗi bài tối đa năm tag, không cần điền đủ nếu thiếu tag liên quan.'});
  if (new Set(selected.map(normalize)).size !== selected.length) findings.push({code:'TAG_DUPLICATE',severity:'error',message:'Không dùng tag trùng sau khi chuẩn hóa.'});
  const unknown = selected.filter(tag => !known.has(normalize(tag)));
  if (unknown.length) findings.push({code:'NEW_TAG_REVIEW',severity:'review',message:'Có tag chưa thuộc inventory; cần review trước khi tạo thêm.'});
  return {status:findings.some(f=>f.severity==='error')?'FAIL':findings.length?'REVIEW_REQUIRED':'STRUCTURAL_PASS',maxTags:5,
    selectedCount:selected.length,canonicalTags:selected.map(tag=>known.get(normalize(tag))??tag),unknownTags:unknown,findings,
    notAssessed:['semanticRelevance','liveArchiveRoutes','inventoryFreshness']};
}
