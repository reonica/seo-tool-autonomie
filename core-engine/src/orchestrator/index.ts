import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';
import { AppError } from '../errors.js';
import { hash } from '../hash.js';
import { Store } from '../state/store.js';
import type { Artifact, Job, StageOutput, WorkflowRunner } from '../contracts/index.js';

export async function runWorkflow(store: Store, site: string, id: string, runner: WorkflowRunner, options: {
  retry?: boolean; leaseMs?: number; onCheckpoint?: (artifact: Artifact) => void;
} = {}): Promise<Job> {
  let job = store.getJob(site, id);
  if (job.status === 'COMPLETED') return job;
  if (job.status === 'CANCELLED' || job.status === 'RECONCILIATION_REQUIRED') throw new AppError('JOB_NOT_RUNNABLE', 'Job cần xử lý riêng trước khi chạy tiếp.');
  if (job.status === 'FAILED' && !options.retry) throw new AppError('EXPLICIT_RETRY_REQUIRED', 'Dùng resume --retry sau khi đã xử lý lỗi.');
  if (job.executionMode !== runner.executionMode) throw new AppError('RUNNER_MODE_MISMATCH', 'Runner không tương thích chế độ job.');
  if (!runner.stages.length || new Set(runner.stages.map(s => s.id)).size !== runner.stages.length) throw new AppError('INVALID_RUNNER', 'Danh sách stage không hợp lệ.');
  const owner = randomUUID(); const leaseMs = options.leaseMs ?? 30_000;
  store.acquire(site, id, owner, runner.id, runner.version, leaseMs);
  let leaseLost = false;
  const heartbeat = setInterval(() => {
    try { store.heartbeat(site, id, owner, leaseMs); } catch { leaseLost = true; }
  }, Math.max(10, Math.floor(leaseMs / 3)));
  heartbeat.unref();
  try {
    const profile = store.getWebsite(site);
    if (hash(profile) !== job.profileHash) { store.setStatus(site, id, owner, 'WAITING_INPUT', 'PROFILE_CHANGED'); return store.getJob(site, id); }
    const saved = store.artifacts(site, id);
    if (saved.length !== job.currentStage || saved.some((a, index) => {
      const expectedInput = hash({ order: job.order, profileHash: job.profileHash, runner: runner.id, version: runner.version,
        stage: runner.stages[index]?.id, dependencies: saved.slice(0, index).map(item => item.hash) });
      return a.stageId !== runner.stages[index]?.id || a.hash !== hash({ kind: a.kind, content: a.content }) || a.inputHash !== expectedInput;
    })) throw new AppError('CHECKPOINT_INVALID', 'Checkpoint không khớp dữ liệu/runner hiện tại.');
    store.setStatus(site, id, owner, 'RUNNING');
    while (job.currentStage < runner.stages.length) {
      job = store.getJob(site, id); const stage = runner.stages[job.currentStage]!;
      if (leaseLost) throw new AppError('LEASE_LOST', 'Runner đã mất lease.');
      const artifacts = store.artifacts(site, id);
      if (stage.approvalOf) {
        const target = artifacts.find(a => a.stageId === stage.approvalOf);
        if (!target) throw new AppError('APPROVAL_TARGET_MISSING', 'Không có artifact cần duyệt.');
        if (!store.isApproved(site, id, stage.id, target.hash)) {
          store.setStatus(site, id, owner, 'WAITING_APPROVAL'); return store.getJob(site, id);
        }
      }
      if (job.stepsUsed >= job.order.budget.maxSteps || job.elapsedMs >= job.order.budget.maxDurationMs) {
        store.setStatus(site, id, owner, 'WAITING_BUDGET', 'BUDGET_EXHAUSTED'); return store.getJob(site, id);
      }
      const inputHash = hash({ order: job.order, profileHash: job.profileHash, runner: runner.id, version: runner.version,
        stage: stage.id, dependencies: artifacts.map(a => a.hash) });
      store.reserveStep(site, id, owner);
      const started = performance.now(); const controller = new AbortController(); let timeout: NodeJS.Timeout | undefined;
      let output: StageOutput;
      try {
        const limit = job.order.budget.maxDurationMs - job.elapsedMs;
        output = await Promise.race([
          stage.execute({ job, profile, artifacts, signal: controller.signal }),
          new Promise<never>((_resolve, reject) => { timeout = setTimeout(() => {
            controller.abort(); reject(new AppError('TIME_BUDGET', 'Stage vượt thời gian cho phép.'));
          }, limit); })
        ]);
      } catch (error) { store.chargeFailureTime(site, id, owner, performance.now() - started); throw error; }
      finally { if (timeout) clearTimeout(timeout); }
      const artifact = store.checkpoint(site, id, owner, job.currentStage, stage.id, inputHash,
        `${runner.id}@${runner.version}`, output, performance.now() - started);
      options.onCheckpoint?.(artifact);
      job = store.getJob(site, id);
    }
    store.setStatus(site, id, owner, 'COMPLETED'); return store.getJob(site, id);
  } catch (error) {
    const code = error instanceof AppError ? error.code : 'STAGE_FAILED';
    try { store.setStatus(site, id, owner, code === 'TIME_BUDGET' || code === 'STEP_BUDGET' ? 'WAITING_BUDGET' : 'FAILED', code); }
    catch { /* A stale runner must not mutate state after losing its lease. */ }
    throw new AppError(code, error instanceof AppError ? error.message : 'Stage thất bại; nội dung lỗi riêng không được ghi vào log.');
  } finally { clearInterval(heartbeat); store.release(site, id, owner); }
}
