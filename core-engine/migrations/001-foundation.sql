CREATE TABLE websites (
 id TEXT PRIMARY KEY, profile_json TEXT NOT NULL CHECK(json_valid(profile_json)), profile_hash TEXT NOT NULL,
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL
) STRICT;
CREATE TABLE jobs (
 id TEXT PRIMARY KEY, website_id TEXT NOT NULL REFERENCES websites(id), workflow_id TEXT NOT NULL,
 execution_mode TEXT NOT NULL CHECK(execution_mode IN ('demo','live')),
 status TEXT NOT NULL CHECK(status IN ('QUEUED','RUNNING','WAITING_APPROVAL','WAITING_INPUT','WAITING_PROVIDER','WAITING_BUDGET','RECONCILIATION_REQUIRED','COMPLETED','FAILED','CANCELLED')),
 current_stage INTEGER NOT NULL DEFAULT 0, order_json TEXT NOT NULL CHECK(json_valid(order_json)),
 profile_hash TEXT NOT NULL, request_key TEXT, request_hash TEXT NOT NULL,
 steps_used INTEGER NOT NULL DEFAULT 0, elapsed_ms INTEGER NOT NULL DEFAULT 0, error_code TEXT,
 runner_id TEXT, runner_version TEXT, lease_owner TEXT, lease_until INTEGER,
 created_at TEXT NOT NULL, updated_at TEXT NOT NULL, UNIQUE(website_id,request_key)
) STRICT;
CREATE TABLE artifacts (
 id TEXT PRIMARY KEY, website_id TEXT NOT NULL, job_id TEXT NOT NULL REFERENCES jobs(id),
 stage_id TEXT NOT NULL, kind TEXT NOT NULL, schema_version INTEGER NOT NULL,
 hash TEXT NOT NULL, input_hash TEXT NOT NULL, producer TEXT NOT NULL,
 content_json TEXT NOT NULL CHECK(json_valid(content_json)), created_at TEXT NOT NULL,
 UNIQUE(job_id,stage_id)
) STRICT;
CREATE TABLE stage_runs (
 job_id TEXT NOT NULL REFERENCES jobs(id), stage_id TEXT NOT NULL, artifact_id TEXT NOT NULL REFERENCES artifacts(id),
 completed_at TEXT NOT NULL, PRIMARY KEY(job_id,stage_id)
) STRICT;
CREATE TABLE approvals (
 id TEXT PRIMARY KEY, website_id TEXT NOT NULL, job_id TEXT NOT NULL REFERENCES jobs(id),
 stage_id TEXT NOT NULL, artifact_hash TEXT NOT NULL, action TEXT NOT NULL,
 actor TEXT NOT NULL, approved_at TEXT NOT NULL,
 UNIQUE(job_id,stage_id,artifact_hash,action)
) STRICT;
CREATE TABLE operations (
 id TEXT PRIMARY KEY, website_id TEXT NOT NULL REFERENCES websites(id), job_id TEXT NOT NULL REFERENCES jobs(id),
 operation_key TEXT NOT NULL, request_hash TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('PENDING','SUCCEEDED','RECONCILIATION_REQUIRED')),
 receipt_json TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
 UNIQUE(website_id,operation_key)
) STRICT;
CREATE TABLE events (
 id INTEGER PRIMARY KEY, website_id TEXT NOT NULL, job_id TEXT NOT NULL REFERENCES jobs(id),
 type TEXT NOT NULL, code TEXT, created_at TEXT NOT NULL
) STRICT;
CREATE INDEX jobs_site_status ON jobs(website_id,status);
CREATE INDEX artifacts_job ON artifacts(website_id,job_id);
