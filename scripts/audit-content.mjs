#!/usr/bin/env node
import { readFileSync, statSync } from 'node:fs';
import { auditEditorial } from '../core-engine/dist/editorial/index.js';
try {
  const [draft, policyFile] = process.argv.slice(2);
  if (!draft || !policyFile || process.argv.length !== 4) throw Error('arguments');
  if (statSync(draft).size > 2_000_000 || statSync(policyFile).size > 100_000) throw Error('size');
  const report = auditEditorial(readFileSync(draft, 'utf8'), JSON.parse(readFileSync(policyFile, 'utf8')));
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  if (report.status === 'FAIL') process.exitCode = 1;
  else if (report.status === 'REVIEW_REQUIRED') process.exitCode = 2;
} catch {
  process.stderr.write('Không kiểm tra được đầu vào. Dùng: npm run audit:content -- <draft.md> <policy.json>; không in nội dung hoặc URL riêng ra lỗi.\n');
  process.exitCode = 1;
}
