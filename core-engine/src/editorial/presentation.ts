import { AppError } from '../errors.js';
import { wordUnits } from './index.js';

export interface PresentationPolicy {
  siteOrigin: string;
  contentType: 'article' | 'product';
  referenceUrl: string;
  templateFingerprint: string;
  artifactSha256: string;
  author: string;
  requiredComponents: string[];
  requiredInteractions: string[];
  excerptWordsExclusive: number;
  maxTags: number;
}
export interface PresentationEvidence {
  url: string;
  contentType: 'article' | 'product';
  referenceUrl: string;
  templateFingerprint: string;
  artifactSha256: string;
  excerpt: string;
  author: string;
  tags: string[];
  viewports: Array<{
    kind: 'desktop' | 'mobile'; width: number; documentWidth: number;
    components: Record<string, number>;
    brokenLocalAnchors: number; failedArticleImages: number;
    typographyMatchesReference: boolean; mediaLayoutMatchesPolicy: boolean;
  }>;
  interactions: Record<string, 'pass' | 'fail' | 'unverified'>;
}

/** Validates recorded observations; does not collect DOM evidence, grant approval or publish. */
export function auditPresentation(policy: PresentationPolicy, evidence: PresentationEvidence) {
  const findings: string[] = [];
  const fail = (code: string): void => { findings.push(code); };
  try {
    const origin = new URL(policy.siteOrigin);
    if (origin.origin !== policy.siteOrigin || origin.protocol !== 'https:' || origin.username || origin.password ||
      !['article', 'product'].includes(policy.contentType) || !policy.author?.trim() ||
      !Array.isArray(policy.requiredComponents) || !policy.requiredComponents.length ||
      !Array.isArray(policy.requiredInteractions) || !policy.requiredInteractions.length ||
      [...policy.requiredComponents, ...policy.requiredInteractions].some(k => typeof k !== 'string' || !/^[a-z][a-zA-Z0-9-]{0,63}$/.test(k)) ||
      !/^[a-f0-9]{64}$/.test(policy.templateFingerprint) || !/^[a-f0-9]{64}$/.test(policy.artifactSha256) ||
      !Number.isSafeInteger(policy.excerptWordsExclusive) || policy.excerptWordsExclusive < 2 ||
      !Number.isSafeInteger(policy.maxTags) || policy.maxTags < 0 ||
      new URL(policy.referenceUrl).origin !== origin.origin) throw Error();
    if (new URL(evidence.url).origin !== origin.origin) fail('SITE_MISMATCH');
    if (evidence.contentType !== policy.contentType) fail('CONTENT_TYPE_MISMATCH');
    if (evidence.referenceUrl !== policy.referenceUrl || evidence.templateFingerprint !== policy.templateFingerprint) fail('TEMPLATE_MISMATCH');
    if (evidence.artifactSha256 !== policy.artifactSha256) fail('ARTIFACT_MISMATCH');
    if (evidence.author !== policy.author) fail('AUTHOR_MISMATCH');
    if (!evidence.excerpt.trim() || wordUnits(evidence.excerpt) >= policy.excerptWordsExclusive) fail('EXCERPT_LENGTH');
    if (!Array.isArray(evidence.tags) || evidence.tags.some(t => typeof t !== 'string' || !t.trim()) ||
      evidence.tags.length > policy.maxTags || new Set(evidence.tags.map(t => t.normalize('NFC').toLowerCase().trim())).size !== evidence.tags.length) fail('TAG_INVALID');
    if (!Array.isArray(evidence.viewports)) throw Error();
    for (const kind of ['desktop', 'mobile']) {
      const views = evidence.viewports.filter(v => v.kind === kind);
      if (views.length !== 1) { fail('VIEWPORT_MISSING_OR_DUPLICATE:' + kind); continue; }
      const view = views[0]!;
      if (!Number.isFinite(view.width) || !Number.isFinite(view.documentWidth) || view.width < 1 ||
        view.documentWidth < view.width || (kind === 'mobile' ? view.width > 480 : view.width < 1024)) fail('VIEWPORT_INVALID:' + kind);
      if (view.documentWidth > view.width + 1) fail('HORIZONTAL_OVERFLOW:' + kind);
      for (const key of policy.requiredComponents) {
        if (!Number.isSafeInteger(view.components?.[key]) || view.components[key]! < 1) fail('COMPONENT_MISSING:' + kind + ':' + key);
      }
      if (view.brokenLocalAnchors !== 0) fail('BROKEN_ANCHORS:' + kind);
      if (view.failedArticleImages !== 0) fail('IMAGES_UNVERIFIED_OR_BROKEN:' + kind);
      if (view.typographyMatchesReference !== true) fail('TYPOGRAPHY_UNVERIFIED:' + kind);
      if (view.mediaLayoutMatchesPolicy !== true) fail('MEDIA_LAYOUT_UNVERIFIED:' + kind);
    }
    for (const key of policy.requiredInteractions) {
      if (evidence.interactions?.[key] !== 'pass') fail('INTERACTION_UNVERIFIED:' + key);
    }
  } catch { throw new AppError('PRESENTATION_INPUT_INVALID', 'Cần policy và bằng chứng kiểm tra toàn trang hợp lệ.'); }
  return { status: findings.length ? 'FAIL' : 'EVIDENCE_PASS', findings,
    notAssessed: ['evidenceAuthenticity', 'historicalAccuracy', 'publicationAuthorization', 'cloudExecution'] };
}
