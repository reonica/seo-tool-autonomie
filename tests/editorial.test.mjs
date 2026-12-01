import test from 'node:test';
import assert from 'node:assert/strict';
import { auditEditorial, inlineReferences, visibleMarkdown, classifyMediaUrl, AppError } from '../core-engine/dist/index.js';

const policy = { domain: 'https://example.com', primaryKeyword: 'mẫu thử', secondaryKeywords: ['nội dung khác'], minimumWordUnits: 1, densityPercentPerGroup: 1.5 };
const article = `# Bài viết minh họa

Đây là **mẫu thử** cho người đọc muốn tìm hiểu một chủ đề.

## I. Giải thích chủ đề

Một ví dụ về **nội dung khác** giúp người đọc đối chiếu thông tin.

## II. Kết luận

Bạn có thể bắt đầu từ những thông tin cụ thể trong bài.

## III. Câu hỏi thường gặp

### 1. Có thể đọc tiếp ở đâu?

Bạn có thể đọc [tài liệu liên quan](https://example.com/reading/) để tìm hiểu thêm.
`;
test('preflight accepts coherent numbering and contextual FAQ link without claiming factual validation', () => {
  const result = auditEditorial(article, policy);
  assert.equal(result.status, 'STRUCTURAL_PASS');
  assert.equal(result.metrics.primaryOccurrences, 1);
  assert.equal(result.metrics.secondaryOccurrences, 1);
  assert.equal(result.metrics.internalLinks, 1);
  assert.ok(result.notAssessed.includes('historicalAccuracy'));
  assert.ok(result.notAssessed.includes('publication'));
});
test('rejects manual title bold, skipped heading levels and too many outbound links', () => {
  const bad = article.replace('# Bài viết minh họa', '# **Bài viết** minh họa').replace('## I.', '##### I.') + '\n' + [1,2,3,4].map(n => `[Nguồn ${n}](https://reference.example.org/item-${n}/)`).join(' ');
  const result = auditEditorial(bad, policy);
  assert.equal(result.status, 'FAIL');
  for (const code of ['HEADING_MANUAL_BOLD','HEADING_TOO_DEEP','HEADING_LEVEL_SKIP','OUTBOUND_LIMIT']) assert.ok(result.findings.some(f => f.code === code));
});
test('balanced link URLs retain label text and image credits do not inflate manuscript counts', () => {
  const text = 'Đọc [hồ sơ](https://example.org/object_(part)).\n\n![Ảnh minh họa](/assets/image.webp)\n\n*Ảnh: người chụp và hồ sơ nguồn.*\n\nCâu kết.';
  const refs = inlineReferences(text);
  assert.equal(refs.length, 2);
  assert.equal(refs[0].destination, 'https://example.org/object_(part)');
  const visible = visibleMarkdown(text);
  assert.match(visible, /Đọc hồ sơ/);
  assert.doesNotMatch(visible, /người chụp|image\.webp/);
  assert.match(visible, /Câu kết/);
});
test('reference syntax is marked for manual review and unsafe URLs fail closed', () => {
  const result = auditEditorial(article + '\n[x][source]\n\n[source]: https://example.org\n\n[Không mở](javascript:alert(1))', policy);
  assert.ok(result.findings.some(f => f.code === 'MARKDOWN_REQUIRES_REVIEW'));
  assert.ok(result.findings.some(f => f.code === 'REFERENCE_URL_UNSAFE'));
});
test('image captions, alt and filenames enforce the eight-word boundary without changing manuscript counts', () => {
  const eight = 'một hai ba bốn năm sáu bảy tám';
  const accepted = article + `\n![${eight}](/assets/mot-hai-ba-bon-nam-sau-bay-tam.webp)\n\n*[${eight}](/image-credits/#photo)*\n`;
  assert.equal(auditEditorial(accepted, policy).status, 'STRUCTURAL_PASS');
  assert.equal(auditEditorial(accepted, policy).metrics.wordUnits, auditEditorial(article, policy).metrics.wordUnits);
  const rejected = accepted.replaceAll(eight, eight + ' chín').replace('bay-tam.webp', 'bay-tam-chin.webp');
  const result = auditEditorial(rejected, policy);
  assert.equal(result.status, 'FAIL');
  for (const code of ['IMAGE_CAPTION_LENGTH','IMAGE_ALT_LENGTH','IMAGE_FILENAME_LENGTH']) assert.ok(result.findings.some(f => f.code === code));
  assert.throws(() => auditEditorial(article, { ...policy, maxImageCaptionWords: -1 }), e => e instanceof AppError && e.code === 'EDITORIAL_POLICY_INVALID');
});
test('nested keywords and nonnumeric limits are rejected before reporting density', () => {
  assert.throws(() => auditEditorial(article, { ...policy, secondaryKeywords: ['thử'] }), e => e instanceof AppError && e.code === 'EDITORIAL_KEYWORDS_OVERLAP');
  assert.throws(() => auditEditorial(article, { ...policy, maxOutboundLinks: '3' }), e => e instanceof AppError && e.code === 'EDITORIAL_POLICY_INVALID');
});
test('URL classification distinguishes share pages from candidates without claiming embed or persistence', () => {
  assert.deepEqual(classifyMediaUrl('https://i.pinimg.com/1200x/example.jpg'), { kind: 'pinterest-image-candidate', embedVerified: false });
  assert.equal(classifyMediaUrl('https://www.pinterest.com/pin/123/').kind, 'pinterest-page');
  assert.equal(classifyMediaUrl('https://photos.icloud.com/shared/album/example').kind, 'icloud-share-page');
  assert.equal(classifyMediaUrl('https://pinterest.com.evil.example/image.jpg').kind, 'remote-url-candidate');
  assert.equal(classifyMediaUrl('https://user:secret@i.pinimg.com/a.jpg').kind, 'unsafe-or-non-https');
});
