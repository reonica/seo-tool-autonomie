export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };
export type DeliveryMode = 'cms-browser' | 'hosting-files' | 'api' | 'offline';
export interface MarketPreset {
  schemaVersion: 1; productName: string; market: string; locale: string;
  timezone: string; deliveryMode: DeliveryMode; voice: string;
}
export interface WebsiteProfile {
  schemaVersion: 1; id: string; name: string; domain: string;
  markets: string[]; locales: string[]; timezone: string;
  cms: { kind: string; deliveryMode: DeliveryMode };
  audience: { description: string };
  editorial: { voice: string; prohibitedClaims: string[] };
  seo: { topicClusters: string[]; internalLinkPolicy: 'relevant-only' };
  media: { providers: string[]; requireRights: true };
  publishing: { mode: 'draft'; requireApproval: true };
  credentialRefs: Record<string, string>;
}
export interface Order {
  schemaVersion: 1; websiteId: string; workflowId: 'new-article';
  executionMode: 'demo' | 'live'; keyword: string;
  budget: { maxSteps: number; maxDurationMs: number };
  requestKey?: string;
}
export const JOB_STATUSES = ['QUEUED', 'RUNNING', 'WAITING_APPROVAL', 'WAITING_INPUT',
  'WAITING_PROVIDER', 'WAITING_BUDGET', 'RECONCILIATION_REQUIRED', 'COMPLETED', 'FAILED', 'CANCELLED'] as const;
export type JobStatus = typeof JOB_STATUSES[number];
export interface Job {
  id: string; websiteId: string; workflowId: string; executionMode: 'demo' | 'live';
  status: JobStatus; currentStage: number; order: Order; profileHash: string;
  stepsUsed: number; elapsedMs: number; errorCode: string | null;
  createdAt: string; updatedAt: string;
}
export interface Artifact {
  id: string; websiteId: string; jobId: string; stageId: string; kind: string;
  schemaVersion: 1; hash: string; inputHash: string; producer: string;
  content: Json; createdAt: string;
}
export interface StageContext { job: Job; profile: WebsiteProfile; artifacts: Artifact[]; signal: AbortSignal }
export interface StageOutput { kind: string; content: Json }
export interface WorkflowStage {
  id: string;
  approvalOf?: string;
  execute(context: StageContext): Promise<StageOutput>;
}
export interface WorkflowRunner {
  id: string; version: string; executionMode: 'demo' | 'live';
  stages: readonly WorkflowStage[];
}
// Contracts describe future adapters; M1 supplies only an offline fixture runner.
export interface CmsCapabilities { inventory: boolean; draft: boolean; preview: boolean; publish: boolean }
export interface CmsConnector { id: string; capabilities(): Promise<CmsCapabilities> }
export interface DeployFile { path: string; sha256: string; bytes: number }
export interface DeployManifest { websiteId: string; artifactHash: string; files: DeployFile[] }
export interface SiteExporter { exportArtifact(artifact: Artifact): Promise<DeployManifest> }
export interface HostingTransport { dryRun(manifest: DeployManifest): Promise<Json> }
export interface MediaProvider { id: string; available(): Promise<boolean> }
export interface AiRunner { id: string; available(): Promise<boolean> }
