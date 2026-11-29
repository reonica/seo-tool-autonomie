import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { DatabaseSync } from 'node:sqlite';
import { Store, hash, runWorkflow, validateProfile, validateOrder, validateOutput, validatePreset, AppError } from '../core-engine/dist/index.js';
import { makeProfile } from '../core-engine/dist/cli/index.js';
import { demoRunner } from '../extensions/demo-runner/dist/index.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const preset = JSON.parse(readFileSync(new URL('../config/presets/vietnam.json', import.meta.url), 'utf8'));
const baseProfile = JSON.parse(readFileSync(new URL('../config/examples/website.json', import.meta.url), 'utf8'));
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'seonomie-test-')); const store = new Store(join(dir, 'workspace'));
  t.after(() => { try { store.close(); } catch {} rmSync(dir, { recursive: true, force: true }); });
  return { dir, store };
}
function order(websiteId = 'example', extra = {}) {
  return { schemaVersion: 1, websiteId, workflowId: 'new-article', executionMode: 'demo', keyword: 'chủ đề', budget: { maxSteps: 16, maxDurationMs: 60000 }, ...extra };
}
function seed(store) { store.addWebsite(baseProfile); return store.createJob(order()); }
const code = expected => error => error instanceof AppError && error.code === expected;
function cli(args, env = {}) { return spawnSync(process.execPath, ['scripts/cli.mjs', ...args], { cwd: root, encoding: 'utf8', env: { ...process.env, SEONOMIE_WORKSPACE: '', ...env } }); }

test('onboarding handles two websites and international profiles without core changes', t => {
  const { store } = fixture(t); store.addWebsite(baseProfile);
  const alternate = { ...preset, productName: 'Example Global', market: 'FR', locale: 'fr-FR', timezone: 'Europe/Paris' };
  const second = makeProfile(alternate, { id: 'shop', name: 'Example Shop', domain: 'https://shop.example.com', deliveryMode: 'hosting-files' });
  store.addWebsite(second);
  assert.equal(store.getWebsite('shop').locales[0], 'fr-FR');
  assert.equal(store.getWebsite('example').locales[0], 'vi-VN');
  const job = store.createJob(order());
  assert.throws(() => store.getJob('shop', job.id), code('JOB_NOT_FOUND'));
  assert.throws(() => store.artifacts('shop', job.id), code('JOB_NOT_FOUND'));
  assert.throws(() => store.report('shop', job.id), code('JOB_NOT_FOUND'));
  assert.equal(store.listJobs('shop').length, 0);
});

test('schema rejects unknown/raw secrets, bad domain/locale/mode and status strings', () => {
  for (const change of [{ password: 'DO_NOT_PRINT_THIS_VALUE' }, { credentialRefs: { api: 'raw-value' } },
    { publishing: { mode: 'publish', requireApproval: false } }, { id: '../bad' }, { domain: 'https://user:DO_NOT_PRINT_THIS_VALUE@example.com' },
    { domain: 'https://example.com/path' }, { domain: 'http://example.com' }, { timezone: 'Mars/Crater' }]) {
    assert.throws(() => validateProfile({ ...baseProfile, ...change }), error => !error.message.includes('DO_NOT_PRINT_THIS_VALUE'));
  }
  assert.throws(() => validateOrder({ ...order(), status: 'published' }), code('VALIDATION_ERROR'));
  assert.throws(() => validateOrder(order('example', { budget: { maxSteps: '3', maxDurationMs: 1000 } })), code('VALIDATION_ERROR'));
  assert.throws(() => validateOutput({ kind: 'draft', content: { value: Number.NaN } }), code('INVALID_ARTIFACT'));
  assert.throws(() => validatePreset({ ...preset, productName: 123 }), code('VALIDATION_ERROR'));
  assert.throws(() => validatePreset({ ...preset, locale: 'not_a_locale' }), code('INVALID_LOCALE'));
});

test('credential references stay out of exports and schema errors do not echo values', t => {
  const { store } = fixture(t); store.addWebsite({ ...baseProfile, credentialRefs: { cms: 'env:EXAMPLE_CMS_TOKEN' } });
  assert.equal('credentialRefs' in store.exportProfile('example'), false);
  const dump = JSON.stringify(store.exportProfile('example')); assert.equal(dump.includes('EXAMPLE_CMS_TOKEN'), false);
});

test('request key deduplicates submissions and rejects different inputs', t => {
  const { store } = fixture(t); store.addWebsite(baseProfile);
  const a = store.createJob(order('example', { requestKey: 'request-1' }));
  const b = store.createJob(order('example', { requestKey: 'request-1' })); assert.equal(a.id, b.id);
  assert.throws(() => store.createJob(order('example', { requestKey: 'request-1', keyword: 'khác' })), code('REQUEST_KEY_CONFLICT'));
  assert.equal(store.listJobs('example').length, 1);
});

test('approval binds site/job/hash/action; resume and rerun do not duplicate artifacts', async t => {
  const { store } = fixture(t); const job = seed(store);
  assert.equal((await runWorkflow(store, 'example', job.id, demoRunner)).status, 'WAITING_APPROVAL');
  const before = store.artifacts('example', job.id); assert.equal(before.length, 2);
  assert.throws(() => store.approveDemo('example', job.id, 'wrong'), code('APPROVAL_HASH_MISMATCH'));
  assert.throws(() => store.approveDemo('other-site', job.id, before[1].hash), code('JOB_NOT_FOUND'));
  assert.equal((await runWorkflow(store, 'example', job.id, demoRunner)).status, 'WAITING_APPROVAL');
  assert.deepEqual(store.artifacts('example', job.id).map(a => a.id), before.map(a => a.id));
  store.approveDemo('example', job.id, before[1].hash);
  assert.equal((await runWorkflow(store, 'example', job.id, demoRunner)).status, 'COMPLETED');
  const after = store.artifacts('example', job.id).map(a => a.id);
  await runWorkflow(store, 'example', job.id, demoRunner);
  assert.deepEqual(store.artifacts('example', job.id).map(a => a.id), after);
  assert.equal(store.report('example', job.id).delivery.status, 'NOT_PUBLISHED');
});

test('a second process cannot hold a live lease; stale runner cannot checkpoint', async t => {
  const { store } = fixture(t); const job = seed(store);
  store.acquire('example', job.id, 'first', demoRunner.id, demoRunner.version, 100);
  const peer = new Store(store.workspace); t.after(() => peer.close());
  assert.throws(() => peer.acquire('example', job.id, 'second', demoRunner.id, demoRunner.version, 100), code('JOB_LOCKED'));
  await delay(130);
  peer.acquire('example', job.id, 'second', demoRunner.id, demoRunner.version, 1000);
  assert.throws(() => store.checkpoint('example', job.id, 'first', 0, 'prepare-demo', 'hash', 'test', { kind: 'test', content: {} }, 1), code('LEASE_LOST'));
  peer.release('example', job.id, 'second');
});

test('hard process exit after a committed checkpoint resumes without repeating it', async t => {
  const { store } = fixture(t); const job = seed(store);
  const script = `import { Store,runWorkflow } from './core-engine/dist/index.js';
    import { demoRunner } from './extensions/demo-runner/dist/index.js';
    const store=new Store(process.env.TEST_WORKSPACE);
    await runWorkflow(store,'example',process.env.TEST_JOB,demoRunner,{leaseMs:100,onCheckpoint(){process.exit(23)}});`;
  const crash = spawnSync(process.execPath, ['--input-type=module', '-e', script], { cwd: root, encoding: 'utf8', env: { ...process.env, TEST_WORKSPACE: store.workspace, TEST_JOB: job.id } });
  assert.equal(crash.status, 23, crash.stderr);
  assert.equal(store.getJob('example', job.id).currentStage, 1);
  const artifactId = store.artifacts('example', job.id)[0].id;
  await delay(130);
  assert.equal((await runWorkflow(store, 'example', job.id, demoRunner)).status, 'WAITING_APPROVAL');
  assert.equal(store.artifacts('example', job.id)[0].id, artifactId);
  assert.equal(store.artifacts('example', job.id).length, 2);
});

test('failure records a safe error code and explicit retries consume a finite budget', async t => {
  const { store } = fixture(t); store.addWebsite(baseProfile);
  const job = store.createJob(order('example', { budget: { maxSteps: 1, maxDurationMs: 60000 } }));
  const bad = { id: 'failure-test', version: '1', executionMode: 'demo', stages: [{ id: 'fail', async execute() { throw new Error('PRIVATE_ERROR_SHOULD_NOT_ESCAPE'); } }] };
  await assert.rejects(runWorkflow(store, 'example', job.id, bad), e => e.code === 'STAGE_FAILED' && !e.message.includes('PRIVATE_ERROR'));
  await assert.rejects(runWorkflow(store, 'example', job.id, bad), code('EXPLICIT_RETRY_REQUIRED'));
  assert.equal((await runWorkflow(store, 'example', job.id, bad, { retry: true })).status, 'WAITING_BUDGET');
  assert.equal(store.getJob('example', job.id).stepsUsed, 1);
  assert.equal(JSON.stringify(store.report('example', job.id)).includes('PRIVATE_ERROR'), false);
});

test('time limit aborts a hanging fixture stage and records waiting budget', async t => {
  const { store } = fixture(t); store.addWebsite(baseProfile);
  const job = store.createJob(order('example', { budget: { maxSteps: 3, maxDurationMs: 20 } }));
  const runner = { id: 'timeout-test', version: '1', executionMode: 'demo', stages: [{ id: 'hang', execute: () => new Promise(() => {}) }] };
  await assert.rejects(runWorkflow(store, 'example', job.id, runner), code('TIME_BUDGET'));
  assert.equal(store.getJob('example', job.id).status, 'WAITING_BUDGET');
  assert.equal(store.artifacts('example', job.id).length, 0);
});

test('runner version drift and altered artifacts cannot silently resume', async t => {
  const { store } = fixture(t); const job = seed(store);
  await runWorkflow(store, 'example', job.id, demoRunner);
  await assert.rejects(runWorkflow(store, 'example', job.id, { ...demoRunner, version: 'new' }), code('RUNNER_CHANGED'));
  const db = new DatabaseSync(join(store.workspace, 'state', 'seonomie.sqlite'));
  db.prepare("UPDATE artifacts SET content_json='{}' WHERE job_id=? AND stage_id='fixture-draft'").run(job.id); db.close();
  await assert.rejects(runWorkflow(store, 'example', job.id, demoRunner), code('CHECKPOINT_INVALID'));
});

test('operation ledger returns receipts and never resets ambiguous operations for blind retry', t => {
  const { store } = fixture(t); const job = seed(store);
  const request = { action: 'draft', hash: 'example' };
  const a = store.beginOperation('example', job.id, 'create-draft', request);
  const b = store.beginOperation('example', job.id, 'create-draft', request); assert.equal(a.id, b.id);
  store.finishOperation('example', job.id, a.id, 'RECONCILIATION_REQUIRED', null);
  assert.equal(store.beginOperation('example', job.id, 'create-draft', request).status, 'RECONCILIATION_REQUIRED');
  assert.throws(() => store.finishOperation('example', job.id, a.id, 'SUCCEEDED', { cmsId: '42' }), code('OPERATION_IMMUTABLE'));
  assert.throws(() => store.beginOperation('example', job.id, 'create-draft', { action: 'other' }), code('OPERATION_CONFLICT'));
});

test('SQLite consistent backup restores profiles/jobs/artifacts and refuses overwriting existing data', async t => {
  const { dir, store } = fixture(t); const job = seed(store);
  await runWorkflow(store, 'example', job.id, demoRunner);
  assert.throws(() => Store.restore(join(store.workspace, 'state', 'seonomie.sqlite'), join(dir, 'not-snapshot')), code('BACKUP_NOT_SNAPSHOT'));
  const backup = await store.backup(); const destination = join(dir, 'restored');
  const restored = Store.restore(backup, destination); t.after(() => restored.close());
  assert.deepEqual(restored.getWebsite('example'), store.getWebsite('example'));
  assert.deepEqual(restored.artifacts('example', job.id), store.artifacts('example', job.id));
  assert.equal(restored.getJob('example', job.id).status, 'WAITING_APPROVAL');
  assert.throws(() => Store.restore(backup, destination), code('RESTORE_TARGET_EXISTS'));
  const peer = new Store(store.workspace); t.after(() => peer.close());
  assert.equal(peer.listJobs('example').length, 1); // migration is not run twice
});

test('tampered migration checksum is rejected rather than applying code to unknown state', t => {
  const { dir } = fixture(t); const path = join(dir, 'corrupt'); const s = new Store(path); s.close();
  const db = new DatabaseSync(join(path, 'state', 'seonomie.sqlite'));
  db.prepare("UPDATE schema_migrations SET checksum='wrong'").run(); db.close();
  assert.throws(() => new Store(path), code('MIGRATION_MISMATCH'));
});

test('runtime cannot be placed inside source or redirected through a state symlink', t => {
  const { dir } = fixture(t);
  assert.throws(() => new Store(join(root, 'private-workspace', 'runtime-test')), code('UNSAFE_WORKSPACE'));
  const unsafe = join(dir, 'unsafe'); const outside = join(dir, 'outside'); mkdirSync(unsafe); mkdirSync(outside);
  symlinkSync(outside, join(unsafe, 'state'));
  assert.throws(() => new Store(unsafe), code('UNSAFE_WORKSPACE'));
});

test('CLI imports neutral profile, exports safely, pauses demo, and refuses live execution', t => {
  const { dir } = fixture(t); const workspace = join(dir, 'cli');
  let result = cli(['init', '--profile', 'config/examples/website.json', '--workspace', workspace]); assert.equal(result.status, 0, result.stderr);
  result = cli(['order', '--site', 'example', '--keyword', 'chủ đề', '--workspace', workspace]); assert.equal(result.status, 0, result.stderr);
  const job = JSON.parse(result.stdout);
  result = cli(['run', '--site', 'example', '--job', job.id, '--workspace', workspace]); assert.notEqual(result.status, 0);
  assert.equal(JSON.parse(result.stderr).error.code, 'LIVE_RUNNER_NOT_IMPLEMENTED');
  result = cli(['demo', '--pause-for-review', '--workspace', workspace]); assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(result.stdout).report.job.status, 'WAITING_APPROVAL');
  const bad = join(dir, 'secret.json'); writeFileSync(bad, JSON.stringify({ ...baseProfile, password: 'DO_NOT_PRINT_THIS_VALUE' }));
  result = cli(['init', '--profile', bad, '--workspace', join(dir, 'bad-cli')]); assert.notEqual(result.status, 0);
  assert.equal((result.stdout + result.stderr).includes('DO_NOT_PRINT_THIS_VALUE'), false);
});

test('demo succeeds with process network APIs forbidden and produces no false publish/audit claim', () => {
  const script = `import net from 'node:net';import http from 'node:http';import https from 'node:https';
    const forbidden=()=>{throw new Error('NETWORK_DISABLED')};globalThis.fetch=forbidden;net.connect=forbidden;net.createConnection=forbidden;http.request=forbidden;https.request=forbidden;
    await import('./scripts/cli.mjs');`;
  // With -e, use an explicit argv shape for the CLI.
  const fixedScript = `process.argv=['node','scripts/cli.mjs','demo'];${script}`;
  const offline = spawnSync(process.execPath, ['--input-type=module', '-e', fixedScript], { cwd: root, encoding: 'utf8', env: { ...process.env, SEONOMIE_WORKSPACE: '' } });
  assert.equal(offline.status, 0, offline.stderr); const report = JSON.parse(offline.stdout);
  assert.equal(report.report.job.status, 'COMPLETED'); assert.equal(report.report.delivery.status, 'NOT_PUBLISHED');
  assert.equal(report.report.artifacts.at(-1).content.audit, 'NOT_PERFORMED');
  rmSync(report.workspace, { recursive: true, force: true });
});
