#!/usr/bin/env node
import { readFileSync, statSync } from 'node:fs';
import { auditPresentation } from '../core-engine/dist/editorial/presentation.js';
try {
  const files = process.argv.slice(2);
  if (files.length !== 2 || files.some(f => statSync(f).size > 2_000_000)) throw Error();
  const [policy, evidence] = files.map(f => JSON.parse(readFileSync(f, 'utf8')));
  const result = auditPresentation(policy, evidence);
  process.stdout.write(JSON.stringify(result, null, 2) + '\n');
  if (result.status !== 'EVIDENCE_PASS') process.exitCode = 1;
} catch {
  process.stderr.write('Không kiểm tra được đầu vào. Dùng audit:presentation -- <policy.json> <evidence.json>.\n');
  process.exitCode = 1;
}
