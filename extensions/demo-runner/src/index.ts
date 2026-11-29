import type { WorkflowRunner } from '@seonomie/core';

export const demoRunner: WorkflowRunner = {
  id: 'offline-fixture', version: '0.1.0', executionMode: 'demo',
  stages: [
    { id: 'prepare-demo', async execute({ job, profile }) {
      return { kind: 'demo-brief', content: { demo: true, keyword: job.order.keyword,
        locale: profile.locales[0]!, market: profile.markets[0]!,
        note: 'Fixture minh họa trạng thái job; chưa nghiên cứu keyword hoặc kiểm định SEO.' } };
    } },
    { id: 'fixture-draft', async execute() {
      return { kind: 'demo-draft', content: { demo: true, title: 'Bản nháp minh họa', format: 'markdown',
        body: '# Bản nháp minh họa\n\nĐây là nội dung cố định để thử checkpoint và phê duyệt. Không phải bài SEO đã nghiên cứu.',
        sources: [], deliveryStatus: 'NOT_PUBLISHED' } };
    } },
    { id: 'review-demo', approvalOf: 'fixture-draft', async execute() {
      return { kind: 'demo-report', content: { demo: true, result: 'FOUNDATION_DEMO_COMPLETE',
        audit: 'NOT_PERFORMED', publishing: 'NOT_PUBLISHED', aiCalls: 0, cost: 0,
        next: 'Engine SEO, media và kết nối CMS/hosting nằm ở các milestone tiếp theo.' } };
    } }
  ]
};
