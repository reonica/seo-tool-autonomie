import { DatabaseSync, backup as sqliteBackup } from 'node:sqlite';
import { chmodSync, constants, copyFileSync, existsSync, lstatSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { Artifact, Job, JobStatus, Json, Order, StageOutput, WebsiteProfile } from '../contracts/index.js';
import { AppError } from '../errors.js';
import { hash } from '../hash.js';
import { initializeWorkspace, workspacePath } from '../workspace.js';
import { validateOrder, validateOutput, validateProfile } from '../validation/index.js';

type Row = Record<string, unknown>;
const now = (): string => new Date().toISOString();
const migrationSql = readFileSync(new URL('../../migrations/001-foundation.sql', import.meta.url), 'utf8');
const migrationChecksum = hash(migrationSql);
export class Store {
  private readonly db: DatabaseSync;
  readonly workspace: string;
  constructor(path: string) {
    this.workspace = workspacePath(path); initializeWorkspace(this.workspace);
    const file = join(this.workspace, 'state', 'seonomie.sqlite');
    if (existsSync(file) && lstatSync(file).isSymbolicLink()) throw new AppError('UNSAFE_WORKSPACE', 'Database không được là symlink.');
    this.db = new DatabaseSync(file, { allowExtension: false });
    try {
      chmodSync(file, 0o600);
      this.db.exec('PRAGMA foreign_keys=ON; PRAGMA trusted_schema=OFF; PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL;');
      this.db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version INTEGER PRIMARY KEY, checksum TEXT NOT NULL, applied_at TEXT NOT NULL) STRICT;');
      this.transaction(() => {
        const versions = this.db.prepare('SELECT version,checksum FROM schema_migrations ORDER BY version').all();
        if (versions.some(v => v.version !== 1 || v.checksum !== migrationChecksum)) throw new AppError('MIGRATION_MISMATCH', 'Schema không tương thích phiên bản công cụ. Khôi phục bản backup hoặc dùng phiên bản phù hợp.');
        if (!versions.length) {
          this.db.exec(migrationSql);
          this.db.prepare('INSERT INTO schema_migrations VALUES (1,?,?)').run(migrationChecksum, now());
        }
      });
    } catch (error) { this.db.close(); throw error; }
  }
  close(): void { this.db.close(); }
  transaction<T>(work: () => T): T {
    this.db.exec('BEGIN IMMEDIATE');
    try { const result = work(); this.db.exec('COMMIT'); return result; }
    catch (error) { this.db.exec('ROLLBACK'); throw error; }
  }
  private event(site: string, job: string, type: string, code: string | null = null): void {
    this.db.prepare('INSERT INTO events(website_id,job_id,type,code,created_at) VALUES(?,?,?,?,?)').run(site, job, type, code, now());
  }
  addWebsite(input: unknown): WebsiteProfile {
    const profile = validateProfile(input);
    if (this.db.prepare('SELECT id FROM websites WHERE id=?').get(profile.id)) throw new AppError('WEBSITE_EXISTS', 'Website ID đã tồn tại.');
    const timestamp = now();
    this.db.prepare('INSERT INTO websites VALUES(?,?,?,?,?)').run(profile.id, JSON.stringify(profile), hash(profile), timestamp, timestamp);
    return profile;
  }
  getWebsite(site: string): WebsiteProfile {
    const row = this.db.prepare('SELECT profile_json FROM websites WHERE id=?').get(site);
    if (!row) throw new AppError('WEBSITE_NOT_FOUND', 'Không tìm thấy website.');
    return validateProfile(JSON.parse(String(row.profile_json)));
  }
  listWebsites(): Array<Pick<WebsiteProfile, 'id' | 'name' | 'domain' | 'markets' | 'locales'>> {
    return this.db.prepare('SELECT id FROM websites ORDER BY id').all().map(row => {
      const p = this.getWebsite(String(row.id)); return { id: p.id, name: p.name, domain: p.domain, markets: p.markets, locales: p.locales };
    });
  }
  exportProfile(site: string): Omit<WebsiteProfile, 'credentialRefs'> {
    const { credentialRefs: _refs, ...safe } = this.getWebsite(site); return safe;
  }
  private job(row: Row): Job {
    return { id: String(row.id), websiteId: String(row.website_id), workflowId: String(row.workflow_id),
      executionMode: row.execution_mode as Job['executionMode'], status: row.status as JobStatus,
      currentStage: Number(row.current_stage), order: validateOrder(JSON.parse(String(row.order_json))),
      profileHash: String(row.profile_hash), stepsUsed: Number(row.steps_used), elapsedMs: Number(row.elapsed_ms),
      errorCode: row.error_code === null ? null : String(row.error_code), createdAt: String(row.created_at), updatedAt: String(row.updated_at) };
  }
  getJob(site: string, id: string): Job {
    const row = this.db.prepare('SELECT * FROM jobs WHERE id=? AND website_id=?').get(id, site);
    if (!row) throw new AppError('JOB_NOT_FOUND', 'Không tìm thấy job trong website này.');
    return this.job(row);
  }
  listJobs(site: string): Job[] {
    this.getWebsite(site); return this.db.prepare('SELECT * FROM jobs WHERE website_id=? ORDER BY created_at,id').all(site).map(row => this.job(row));
  }
  createJob(input: unknown): Job {
    const order = validateOrder(input); const profile = this.getWebsite(order.websiteId);
    return this.transaction(() => {
      if (order.requestKey) {
        const prior = this.db.prepare('SELECT * FROM jobs WHERE website_id=? AND request_key=?').get(order.websiteId, order.requestKey);
        if (prior) {
          if (prior.request_hash !== hash(order)) throw new AppError('REQUEST_KEY_CONFLICT', 'Request key đã được dùng cho nội dung khác.');
          return this.job(prior);
        }
      }
      const id = randomUUID(); const timestamp = now();
      this.db.prepare(`INSERT INTO jobs(id,website_id,workflow_id,execution_mode,status,order_json,profile_hash,request_key,request_hash,created_at,updated_at)
        VALUES(?,?,?,?,'QUEUED',?,?,?,?,?,?)`).run(id, order.websiteId, order.workflowId, order.executionMode,
          JSON.stringify(order), hash(profile), order.requestKey ?? null, hash(order), timestamp, timestamp);
      this.event(order.websiteId, id, 'JOB_CREATED'); return this.getJob(order.websiteId, id);
    });
  }
  artifacts(site: string, id: string): Artifact[] {
    this.getJob(site, id);
    return this.db.prepare('SELECT * FROM artifacts WHERE website_id=? AND job_id=? ORDER BY rowid').all(site, id).map(row => ({
      id: String(row.id), websiteId: String(row.website_id), jobId: String(row.job_id), stageId: String(row.stage_id),
      kind: String(row.kind), schemaVersion: 1, hash: String(row.hash), inputHash: String(row.input_hash),
      producer: String(row.producer), content: JSON.parse(String(row.content_json)) as Json, createdAt: String(row.created_at)
    }));
  }
  acquire(site: string, id: string, owner: string, runnerId: string, version: string, ttlMs: number): void {
    this.transaction(() => {
      this.getJob(site, id);
      const row = this.db.prepare('SELECT lease_owner,lease_until,runner_id,runner_version FROM jobs WHERE id=? AND website_id=?').get(id, site)!;
      if (row.lease_owner && Number(row.lease_until) > Date.now()) throw new AppError('JOB_LOCKED', 'Job đang được một runner khác xử lý.');
      if (row.runner_id && (row.runner_id !== runnerId || row.runner_version !== version)) throw new AppError('RUNNER_CHANGED', 'Runner đã đổi; cần migration/review job thay vì tự resume.');
      this.db.prepare('UPDATE jobs SET lease_owner=?,lease_until=?,runner_id=?,runner_version=?,updated_at=? WHERE id=? AND website_id=?')
        .run(owner, Date.now() + ttlMs, runnerId, version, now(), id, site);
    });
  }
  private assertLease(site: string, id: string, owner: string): void {
    const row = this.db.prepare('SELECT lease_owner,lease_until FROM jobs WHERE id=? AND website_id=?').get(id, site);
    if (!row || row.lease_owner !== owner || Number(row.lease_until) <= Date.now()) throw new AppError('LEASE_LOST', 'Runner không còn quyền giữ job.');
  }
  heartbeat(site: string, id: string, owner: string, ttlMs: number): void {
    this.transaction(() => { this.assertLease(site, id, owner); this.db.prepare('UPDATE jobs SET lease_until=? WHERE id=? AND website_id=?').run(Date.now() + ttlMs, id, site); });
  }
  release(site: string, id: string, owner: string): void {
    this.db.prepare('UPDATE jobs SET lease_owner=NULL,lease_until=NULL WHERE id=? AND website_id=? AND lease_owner=?').run(id, site, owner);
  }
  setStatus(site: string, id: string, owner: string, status: JobStatus, code: string | null = null): void {
    this.transaction(() => {
      this.assertLease(site, id, owner);
      this.db.prepare('UPDATE jobs SET status=?,error_code=?,updated_at=? WHERE id=? AND website_id=?').run(status, code, now(), id, site);
      this.event(site, id, status, code);
    });
  }
  reserveStep(site: string, id: string, owner: string): void {
    this.transaction(() => {
      this.assertLease(site, id, owner); const job = this.getJob(site, id);
      if (job.stepsUsed >= job.order.budget.maxSteps) throw new AppError('STEP_BUDGET', 'Job đã hết ngân sách stage.');
      this.db.prepare('UPDATE jobs SET steps_used=steps_used+1,updated_at=? WHERE id=? AND website_id=?').run(now(), id, site);
      this.event(site, id, 'STAGE_STARTED');
    });
  }
  chargeFailureTime(site: string, id: string, owner: string, elapsedMs: number): void {
    this.transaction(() => {
      this.assertLease(site, id, owner);
      this.db.prepare('UPDATE jobs SET elapsed_ms=elapsed_ms+? WHERE id=? AND website_id=?').run(Math.max(0, Math.ceil(elapsedMs)), id, site);
    });
  }
  checkpoint(site: string, id: string, owner: string, expectedStage: number, stageId: string, inputHash: string, producer: string, input: StageOutput, elapsedMs: number): Artifact {
    const output = validateOutput(input);
    return this.transaction(() => {
      this.assertLease(site, id, owner); const job = this.getJob(site, id);
      if (job.currentStage !== expectedStage) throw new AppError('CHECKPOINT_CONFLICT', 'Stage đã thay đổi.');
      const artifactId = randomUUID(); const timestamp = now(); const contentHash = hash(output);
      this.db.prepare('INSERT INTO artifacts VALUES(?,?,?,?,?,?,?,?,?,?,?)').run(artifactId, site, id, stageId, output.kind, 1,
        contentHash, inputHash, producer, JSON.stringify(output.content), timestamp);
      this.db.prepare('INSERT INTO stage_runs VALUES(?,?,?,?)').run(id, stageId, artifactId, timestamp);
      this.db.prepare(`UPDATE jobs SET current_stage=current_stage+1,elapsed_ms=elapsed_ms+?,updated_at=?
        WHERE id=? AND website_id=?`).run(Math.max(0, Math.ceil(elapsedMs)), timestamp, id, site);
      this.event(site, id, 'STAGE_COMPLETED');
      return { id: artifactId, websiteId: site, jobId: id, stageId, kind: output.kind, schemaVersion: 1,
        hash: contentHash, inputHash, producer, content: output.content, createdAt: timestamp };
    });
  }
  isApproved(site: string, id: string, stage: string, artifactHash: string): boolean {
    this.getJob(site, id);
    return !!this.db.prepare("SELECT id FROM approvals WHERE website_id=? AND job_id=? AND stage_id=? AND artifact_hash=? AND action='review-demo'").get(site, id, stage, artifactHash);
  }
  approveDemo(site: string, id: string, artifactHash: string, actor = 'local-user'): void {
    this.transaction(() => {
      const job = this.getJob(site, id);
      if (job.executionMode !== 'demo' || job.status !== 'WAITING_APPROVAL') throw new AppError('APPROVAL_NOT_EXPECTED', 'Job không chờ duyệt demo.');
      const target = this.artifacts(site, id).find(a => a.stageId === 'fixture-draft');
      if (!target || target.hash !== artifactHash) throw new AppError('APPROVAL_HASH_MISMATCH', 'Hash được duyệt không khớp artifact hiện tại.');
      this.db.prepare("INSERT OR IGNORE INTO approvals VALUES(?,?,?,?,?,'review-demo',?,?)").run(randomUUID(), site, id, 'review-demo', artifactHash, actor, now());
      this.event(site, id, 'DEMO_APPROVED');
    });
  }
  beginOperation(site: string, id: string, operationKey: string, request: Json): { id: string; status: string; receipt: Json | null } {
    this.getJob(site, id);
    return this.transaction(() => {
      const prior = this.db.prepare('SELECT * FROM operations WHERE website_id=? AND operation_key=?').get(site, operationKey);
      if (prior) {
        if (prior.job_id !== id || prior.request_hash !== hash(request)) throw new AppError('OPERATION_CONFLICT', 'Operation key có nội dung hoặc job khác.');
        return { id: String(prior.id), status: String(prior.status), receipt: prior.receipt_json ? JSON.parse(String(prior.receipt_json)) as Json : null };
      }
      const op = randomUUID(); const timestamp = now();
      this.db.prepare("INSERT INTO operations VALUES(?,?,?,?,?,'PENDING',NULL,?,?)").run(op, site, id, operationKey, hash(request), timestamp, timestamp);
      return { id: op, status: 'PENDING', receipt: null };
    });
  }
  finishOperation(site: string, id: string, op: string, status: 'SUCCEEDED' | 'RECONCILIATION_REQUIRED', receipt: Json | null): void {
    this.transaction(() => {
      this.getJob(site, id);
      const row = this.db.prepare('SELECT status,receipt_json FROM operations WHERE id=? AND website_id=? AND job_id=?').get(op, site, id);
      if (!row) throw new AppError('OPERATION_NOT_FOUND', 'Không tìm thấy operation trong job này.');
      if (row.status !== 'PENDING') {
        if (row.status === status && row.receipt_json === JSON.stringify(receipt)) return;
        throw new AppError('OPERATION_IMMUTABLE', 'Kết quả operation đã được ghi nhận.');
      }
      this.db.prepare('UPDATE operations SET status=?,receipt_json=?,updated_at=? WHERE id=? AND website_id=? AND job_id=?')
        .run(status, JSON.stringify(receipt), now(), op, site, id);
    });
  }
  report(site: string, id: string): Record<string, unknown> {
    const job = this.getJob(site, id);
    return { schemaVersion: 1, job, artifacts: this.artifacts(site, id),
      events: this.db.prepare('SELECT type,code,created_at FROM events WHERE website_id=? AND job_id=? ORDER BY id').all(site, id),
      approvals: this.db.prepare('SELECT stage_id,artifact_hash,action,approved_at FROM approvals WHERE website_id=? AND job_id=?').all(site, id),
      usage: { steps: job.stepsUsed, elapsedMs: job.elapsedMs, aiCalls: 0, money: null },
      delivery: { status: 'NOT_PUBLISHED', reason: job.executionMode === 'demo' ? 'OFFLINE_FIXTURE' : 'LIVE_RUNNER_NOT_IMPLEMENTED' } };
  }
  async backup(): Promise<string> {
    const active = this.db.prepare('SELECT id FROM jobs WHERE lease_owner IS NOT NULL AND lease_until>?').get(Date.now());
    if (active) throw new AppError('WORKSPACE_BUSY', 'Chờ runner kết thúc trước khi backup.');
    const target = join(this.workspace, 'backups', `${Date.now()}-${randomUUID()}.sqlite`);
    await sqliteBackup(this.db, target); chmodSync(target, 0o600); return target;
  }
  static restore(source: string, destination: string): Store {
    const path = workspacePath(destination); initializeWorkspace(path);
    const target = join(path, 'state', 'seonomie.sqlite');
    if (existsSync(target)) throw new AppError('RESTORE_TARGET_EXISTS', 'Restore chỉ vào workspace chưa có database.');
    if (existsSync(source + '-wal') && statSync(source + '-wal').size > 0) throw new AppError('BACKUP_NOT_SNAPSHOT', 'Dùng snapshot tạo bởi lệnh backup; không copy database đang có WAL chưa hợp nhất.');
    const probe = new DatabaseSync(source, { readOnly: true, allowExtension: false });
    try {
      if (probe.prepare('PRAGMA integrity_check').get()?.integrity_check !== 'ok') throw new AppError('BACKUP_INVALID', 'Backup không qua integrity check.');
      const versions = probe.prepare('SELECT version,checksum FROM schema_migrations').all();
      if (versions.length !== 1 || versions[0]?.version !== 1 || versions[0]?.checksum !== migrationChecksum) throw new AppError('MIGRATION_MISMATCH', 'Backup không tương thích.');
    } finally { probe.close(); }
    copyFileSync(source, target, constants.COPYFILE_EXCL); chmodSync(target, 0o600); return new Store(path);
  }
}
