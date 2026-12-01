export class CmsBridgeError extends Error {
  constructor(readonly code: string) { super(code); this.name = 'CmsBridgeError'; }
}
export interface CmsBridgeConfig { endpoint: string; expectedSiteUrl: string; token: string }
type JsonRecord = Record<string, unknown>;
type ReadCollection = 'posts' | 'pages' | 'tags' | 'categories' | 'media';
const reads = new Set(['posts','pages','tags','categories','media']);
function object(value: unknown): value is JsonRecord { return value !== null && typeof value === 'object' && !Array.isArray(value); }
export class CmsHttpClient {
  private readonly endpoint: URL;
  private readonly site: string;
  private verified = false;
  constructor(private readonly config: CmsBridgeConfig, private readonly request: typeof fetch = fetch,
    options: { allowLoopbackHttpForTests?: boolean } = {}) {
    try {
      this.endpoint = new URL(config.endpoint); const site = new URL(config.expectedSiteUrl);
      const localTest = options.allowLoopbackHttpForTests && this.endpoint.protocol === 'http:' && ['127.0.0.1','localhost','[::1]'].includes(this.endpoint.hostname);
      if ((!localTest && this.endpoint.protocol !== 'https:') || this.endpoint.username || this.endpoint.password || this.endpoint.search || this.endpoint.hash || site.origin !== this.endpoint.origin || site.pathname !== '/' || site.search || site.hash || site.username || site.password || !config.token || config.token.length < 32) throw Error();
      this.site = site.origin;
    } catch { throw new CmsBridgeError('CMS_CONFIG_INVALID'); }
  }
  private async call(action: string, data: JsonRecord = {}, write = false): Promise<JsonRecord> {
    const url = new URL(this.endpoint); url.searchParams.set('action', action);
    const body = write ? JSON.stringify(data) : undefined;
    if (body && Buffer.byteLength(body) > 12_000_000) throw new CmsBridgeError('CMS_INPUT_TOO_LARGE');
    if (!write) for (const [key,value] of Object.entries(data)) url.searchParams.set(key,String(value));
    let response: Response;
    try {
      response = await this.request(url, { method: write ? 'POST' : 'GET', headers: {
        Authorization: `Bearer ${this.config.token}`, Accept: 'application/json', ...(write ? {'Content-Type':'application/json'} : {})
      }, ...(body === undefined ? {} : { body }), redirect: 'error', signal: AbortSignal.timeout(30_000) });
    } catch { throw new CmsBridgeError(write ? 'CMS_WRITE_AMBIGUOUS' : 'CMS_UNREACHABLE'); }
    let value: unknown;
    try {
      const reader = response.body?.getReader(); if (!reader) throw Error();
      const chunks: Uint8Array[] = []; let bytes = 0;
      while (true) { const result = await reader.read(); if (result.done) break; bytes += result.value.byteLength;
        if (bytes > 16_000_000) { await reader.cancel(); throw Error(); } chunks.push(result.value); }
      value = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch { throw new CmsBridgeError(write ? 'CMS_WRITE_AMBIGUOUS' : 'CMS_RESPONSE_INVALID'); }
    if (!object(value) || value.protocol !== 1 || value.siteUrl !== this.site) throw new CmsBridgeError(write ? 'CMS_WRITE_AMBIGUOUS' : 'CMS_IDENTITY_MISMATCH');
    if (!response.ok || value.ok !== true) {
      if (write && response.status >= 500) throw new CmsBridgeError('CMS_WRITE_AMBIGUOUS');
      // Never expose a remote error message, URL, token, article or stack trace.
      const known = ['VERSION_CONFLICT','OPERATION_CONFLICT','DRAFT_ONLY','TAG_LIMIT','UNKNOWN_TAG','NOT_FOUND','AUTH_REQUIRED','BRIDGE_DISABLED','INVALID_INPUT','MEDIA_INVALID'];
      throw new CmsBridgeError(typeof value.code === 'string' && known.includes(value.code) ? value.code : 'CMS_REQUEST_REJECTED');
    }
    return value;
  }
  async capabilities(): Promise<JsonRecord> {
    const result = await this.call('capabilities');
    if (!object(result.capabilities) || result.capabilities.draftSave !== true || result.capabilities.publish !== false) throw new CmsBridgeError('CMS_CAPABILITY_MISMATCH');
    this.verified = true; return result;
  }
  private async verify(): Promise<void> { if (!this.verified) await this.capabilities(); }
  async inventory(collection: ReadCollection): Promise<JsonRecord> {
    if (!reads.has(collection)) throw new CmsBridgeError('CMS_COLLECTION_INVALID');
    return this.call('inventory', { collection });
  }
  async get(collection: ReadCollection, id: string): Promise<JsonRecord> {
    if (!reads.has(collection) || !/^[A-Za-z0-9_-]{1,96}$/.test(id)) throw new CmsBridgeError('CMS_INPUT_INVALID');
    return this.call('get', { collection, id });
  }
  async operation(operationId: string): Promise<JsonRecord> {
    if (!/^[A-Za-z0-9_-]{8,120}$/.test(operationId)) throw new CmsBridgeError('CMS_INPUT_INVALID');
    return this.call('operation', { operationId });
  }
  async checkpoint(jobId: string, name: string): Promise<JsonRecord> {
    if (!/^[A-Za-z0-9_-]{8,120}$/.test(jobId) || !/^[a-z][a-z0-9-]{0,63}$/.test(name)) throw new CmsBridgeError('CMS_INPUT_INVALID');
    return this.call('checkpoint-get',{jobId,name});
  }
  async saveCheckpoint(operationId: string, jobId: string, name: string, expectedVersion: number, artifact: JsonRecord): Promise<JsonRecord> {
    if (!/^[A-Za-z0-9_-]{8,120}$/.test(operationId) || !/^[A-Za-z0-9_-]{8,120}$/.test(jobId) || !/^[a-z][a-z0-9-]{0,63}$/.test(name) || !Number.isSafeInteger(expectedVersion) || expectedVersion<0 || !object(artifact)) throw new CmsBridgeError('CMS_INPUT_INVALID');
    await this.verify();
    return this.call('checkpoint-put',{operationId,jobId,name,expectedVersion,artifact},true);
  }
  async saveDraft(operationId: string, collection: 'posts' | 'pages', record: JsonRecord): Promise<JsonRecord> {
    if (!['posts','pages'].includes(collection) || record.status !== 'draft' || !Array.isArray(record.tags) || record.tags.length > 5 || !/^[A-Za-z0-9_-]{8,120}$/.test(operationId)) throw new CmsBridgeError('CMS_DRAFT_INVALID');
    await this.verify();
    return this.call('draft-save', { operationId, collection, record }, true);
  }
  async upload(operationId: string, filename: string, bytes: Uint8Array, alt: string, caption = ''): Promise<JsonRecord> {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+){0,7}\.(?:webp|jpg|jpeg|png)$/.test(filename) || !bytes.length || bytes.length > 8_000_000 || !alt.trim() || alt.trim().split(/\s+/u).length > 8 || caption.trim().split(/\s+/u).filter(Boolean).length > 8 || !/^[A-Za-z0-9_-]{8,120}$/.test(operationId)) throw new CmsBridgeError('CMS_MEDIA_INVALID');
    await this.verify();
    return this.call('media-upload', { operationId, filename, bytesBase64: Buffer.from(bytes).toString('base64'), alt, caption }, true);
  }
}
