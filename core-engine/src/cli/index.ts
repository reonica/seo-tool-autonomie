import { parseArgs } from 'node:util';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { DatabaseSync } from 'node:sqlite';
import { AppError } from '../errors.js';
import type { MarketPreset, Order, WebsiteProfile, WorkflowRunner } from '../contracts/index.js';
import { Store } from '../state/store.js';
import { runWorkflow } from '../orchestrator/index.js';
import { validatePreset, validateProfile } from '../validation/index.js';
import { workspacePath } from '../workspace.js';

export function makeProfile(preset: MarketPreset, fields: { id: string; name: string; domain: string; deliveryMode?: string }): WebsiteProfile {
  return validateProfile({ schemaVersion: 1, id: fields.id, name: fields.name, domain: fields.domain,
    markets: [preset.market], locales: [preset.locale], timezone: preset.timezone,
    cms: { kind: 'custom', deliveryMode: fields.deliveryMode ?? preset.deliveryMode },
    audience: { description: '' }, editorial: { voice: preset.voice, prohibitedClaims: [] },
    seo: { topicClusters: [], internalLinkPolicy: 'relevant-only' },
    media: { providers: ['local'], requireRights: true }, publishing: { mode: 'draft', requireApproval: true }, credentialRefs: {} });
}
function readJson(path: string): unknown {
  if (statSync(path).size > 100_000) throw new AppError('INPUT_TOO_LARGE', 'File cấu hình vượt giới hạn 100 KB.');
  try { return JSON.parse(readFileSync(path, 'utf8')); } catch { throw new AppError('INVALID_JSON', 'File cấu hình không phải JSON hợp lệ.'); }
}
const HELP = `Các lệnh M1 (local, chưa có publishing):
  init --id example --name "Example Studio" --domain https://example.com --workspace <private-dir>
  init --profile config/examples/website.json --workspace <private-dir>
  sites | profile --site <id>
  order --site <id> --keyword "chủ đề" --demo [--request-key <key>]
  run --site <id> --job <job-id>
  resume --site <id> --job <job-id> [--retry]
  status --site <id> [--job <job-id>]
  approve --site <id> --job <job-id> --artifact-hash <hash> --action review-demo
  export --site <id> --job <job-id> [--file]
  backup
  restore --backup <snapshot.sqlite> --workspace <new-private-dir>
  doctor
  demo [--workspace <private-dir>] [--pause-for-review]

Mọi lệnh nhận --workspace; mặc định dùng SEONOMIE_WORKSPACE hoặc ~/.local/share/seonomie.
Preset mặc định: Việt Nam; --preset <json> đổi cấu hình market/locale/branding.
Production CMS, hosting và AI writing chưa có trong M1.`;

export async function main(args: string[], services: { preset: MarketPreset; demoRunner: WorkflowRunner }): Promise<void> {
  let parsed: ReturnType<typeof parseArgs>;
  try {
    parsed = parseArgs({ args, allowPositionals: true, strict: true, options: {
      workspace: { type: 'string' }, id: { type: 'string' }, name: { type: 'string' }, domain: { type: 'string' },
      profile: { type: 'string' }, preset: { type: 'string' }, delivery: { type: 'string' }, site: { type: 'string' }, job: { type: 'string' },
      keyword: { type: 'string' }, demo: { type: 'boolean' }, 'request-key': { type: 'string' },
      'max-steps': { type: 'string' }, 'max-duration-ms': { type: 'string' }, retry: { type: 'boolean' },
      'artifact-hash': { type: 'string' }, action: { type: 'string' }, file: { type: 'boolean' },
      backup: { type: 'string' }, 'pause-for-review': { type: 'boolean' }, help: { type: 'boolean' }
    } });
  } catch { throw new AppError('CLI_ARGUMENTS', 'Tham số không hợp lệ. Chạy npm run cli -- help để xem cú pháp.'); }
  const values = parsed.values;
  const str = (key: string): string | undefined => typeof values[key] === 'string' ? values[key] as string : undefined;
  const required = (key: string): string => {
    const value = str(key); if (!value) throw new AppError('CLI_ARGUMENTS', `Thiếu --${key}.`); return value;
  };
  const out = (value: unknown): void => { stdout.write(JSON.stringify(value, null, 2) + '\n'); };
  const [command = 'help', ...extra] = parsed.positionals;
  if (extra.length) throw new AppError('CLI_ARGUMENTS', 'Lệnh nhận một tên thao tác.');
  if (command === 'help' || values.help) { stdout.write(services.preset.productName + '\n\n' + HELP + '\n'); return; }
  const supported = ['init','sites','profile','order','run','resume','status','approve','export','backup','restore','doctor','demo'];
  if (!supported.includes(command)) throw new AppError('UNKNOWN_COMMAND', 'Lệnh chưa được hỗ trợ trong M1.');
  const path = workspacePath(str('workspace'));
  let preset = validatePreset(services.preset);
  if (str('preset')) preset = validatePreset(readJson(required('preset')));
  if (command === 'doctor') {
    const db = new DatabaseSync(':memory:');
    try { out({ productName: preset.productName, version: '0.1.0', node: process.version,
      sqlite: db.prepare('SELECT sqlite_version() AS version').get(), workspaceExists: existsSync(join(path, 'state', 'seonomie.sqlite')),
      capabilities: { offlineDemo: true, profileOnboarding: true, resume: true, approval: 'demo-only', editorialPreflight: true,
        aiResearchWriting: false, cmsBrowser: false, hostingUpload: false, applePhotos: false } }); }
    finally { db.close(); } return;
  }
  if (command === 'restore') {
    required('workspace'); const restored = Store.restore(required('backup'), path);
    try { out({ restored: true, workspace: restored.workspace, websites: restored.listWebsites() }); } finally { restored.close(); } return;
  }
  let initialProfile: WebsiteProfile | undefined;
  if (command === 'init') {
    if (str('profile')) {
      const data = readJson(required('profile'));
      if (data && typeof data === 'object' && !Array.isArray(data) && !('credentialRefs' in data)) Object.assign(data, { credentialRefs: {} });
      initialProfile = validateProfile(data);
    } else {
      let id = str('id'); let name = str('name'); let domain = str('domain'); let delivery = str('delivery');
      if ((!id || !name || !domain) && stdin.isTTY && stdout.isTTY) {
        const rl = createInterface({ input: stdin, output: stdout });
        try {
          id ??= (await rl.question('Website ID (chữ thường, dấu -): ')).trim();
          name ??= (await rl.question('Tên website: ')).trim();
          domain ??= (await rl.question('Domain HTTPS: ')).trim();
          delivery ??= (await rl.question('Cách bàn giao [cms-browser/hosting-files/api/offline] (cms-browser): ')).trim() || preset.deliveryMode;
        } finally { rl.close(); }
      }
      if (!id || !name || !domain) throw new AppError('CLI_ARGUMENTS', 'Cần --id, --name, --domain hoặc --profile; onboarding tương tác dùng Terminal.');
      initialProfile = makeProfile(preset, { id, name, domain, ...(delivery ? { deliveryMode: delivery } : {}) });
    }
  }
  if (command !== 'init' && command !== 'demo' && !existsSync(join(path, 'state', 'seonomie.sqlite'))) throw new AppError('WORKSPACE_NOT_INITIALIZED', 'Chạy init trước; chưa có database trong workspace này.');
  const store = new Store(command === 'demo' && !str('workspace') && !process.env.SEONOMIE_WORKSPACE ? mkdtempSync(join(tmpdir(), 'seonomie-demo-')) : path);
  try {
    if (command === 'init') { store.addWebsite(initialProfile); out({ initialized: true, workspace: store.workspace, website: store.exportProfile(initialProfile!.id) }); }
    else if (command === 'sites') out(store.listWebsites());
    else if (command === 'profile') out(store.exportProfile(required('site')));
    else if (command === 'order') {
      const order: Order = { schemaVersion: 1, websiteId: required('site'), workflowId: 'new-article',
        executionMode: values.demo ? 'demo' : 'live', keyword: required('keyword'),
        budget: { maxSteps: Number(str('max-steps') ?? 16), maxDurationMs: Number(str('max-duration-ms') ?? 60_000) },
        ...(str('request-key') ? { requestKey: required('request-key') } : {}) };
      out(store.createJob(order));
    } else if (command === 'run' || command === 'resume') {
      const site = required('site'); const id = required('job');
      if (store.getJob(site, id).executionMode !== 'demo') throw new AppError('LIVE_RUNNER_NOT_IMPLEMENTED', 'M1 chỉ chạy fixture demo; job live chưa được thực thi.');
      out(await runWorkflow(store, site, id, services.demoRunner, { retry: values.retry === true }));
    } else if (command === 'status') out(str('job') ? store.report(required('site'), required('job')) : store.listJobs(required('site')));
    else if (command === 'approve') {
      if (required('action') !== 'review-demo') throw new AppError('ACTION_NOT_IMPLEMENTED', 'M1 chỉ hỗ trợ duyệt fixture demo; không có quyền publish.');
      store.approveDemo(required('site'), required('job'), required('artifact-hash')); out({ approved: true, action: 'review-demo' });
    } else if (command === 'export') {
      const report = store.report(required('site'), required('job'));
      if (values.file) {
        const file = join(store.workspace, 'exports', `${required('job')}-${Date.now()}.json`);
        writeFileSync(file, JSON.stringify(report, null, 2) + '\n', { mode: 0o600, flag: 'wx' }); out({ exported: true, file });
      } else out(report);
    } else if (command === 'backup') out({ backup: await store.backup() });
    else if (command === 'demo') {
      const site = 'demo-example';
      if (!store.listWebsites().some(p => p.id === site)) store.addWebsite(makeProfile(preset, { id: site, name: 'Example Studio', domain: 'https://example.com', deliveryMode: 'offline' }));
      const job = store.createJob({ schemaVersion: 1, websiteId: site, workflowId: 'new-article', executionMode: 'demo',
        keyword: 'chủ đề minh họa', budget: { maxSteps: 16, maxDurationMs: 60_000 } });
      await runWorkflow(store, site, job.id, services.demoRunner);
      const waiting = store.getJob(site, job.id).status;
      if (!values['pause-for-review']) {
        const draft = store.artifacts(site, job.id).find(a => a.stageId === 'fixture-draft')!;
        store.approveDemo(site, job.id, draft.hash, 'offline-demo');
        await runWorkflow(store, site, job.id, services.demoRunner);
      }
      out({ productName: preset.productName, workspace: store.workspace, gateObserved: waiting,
        note: 'Demo fixture offline; duyệt demo không phải duyệt production.', report: store.report(site, job.id) });
    }
  } finally { store.close(); }
}
