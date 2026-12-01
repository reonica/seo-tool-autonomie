#!/usr/bin/env node
import { readFileSync, realpathSync, statSync } from 'node:fs';
import { resolve, relative, isAbsolute } from 'node:path';
import { CmsHttpClient, CmsBridgeError } from '../extensions/cms-http/dist/index.js';
function json(file, maximum) { if (!file || statSync(file).size > maximum) throw Error(); return JSON.parse(readFileSync(file,'utf8')); }
try {
  const [configFile, command, inputFile] = process.argv.slice(2);
  if (process.argv.length < 4 || process.argv.length > 5) throw Error();
  const config = json(configFile,100_000);
  if (!config || Object.keys(config).some(k=>!['endpoint','expectedSiteUrl','tokenEnv','mediaRoot'].includes(k)) || typeof config.tokenEnv !== 'string' || !/^[A-Z][A-Z0-9_]{1,80}$/.test(config.tokenEnv)) throw Error();
  const token = process.env[config.tokenEnv]; if (!token) throw new CmsBridgeError('WAITING_CMS_CREDENTIAL');
  const client = new CmsHttpClient({endpoint:config.endpoint,expectedSiteUrl:config.expectedSiteUrl,token});
  const input = inputFile ? json(inputFile,12_000_000) : {};
  let result;
  if (command==='capabilities') result = await client.capabilities();
  else if (command==='inventory') result = await client.inventory(input.collection);
  else if (command==='get') result = await client.get(input.collection,input.id);
  else if (command==='operation') result = await client.operation(input.operationId);
  else if (command==='checkpoint') result = await client.checkpoint(input.jobId,input.name);
  else if (command==='checkpoint-save') result = await client.saveCheckpoint(input.operationId,input.jobId,input.name,input.expectedVersion,input.artifact);
  else if (command==='save-draft') result = await client.saveDraft(input.operationId,input.collection,input.record);
  else if (command==='upload') {
    if (typeof config.mediaRoot!=='string'||!isAbsolute(config.mediaRoot)||typeof input.file!=='string'||isAbsolute(input.file)) throw Error();
    const root=realpathSync(config.mediaRoot), file=realpathSync(resolve(root,input.file)), rel=relative(root,file);
    if (!rel || rel.startsWith('..') || isAbsolute(rel) || !statSync(file).isFile() || statSync(file).size>8_000_000) throw Error();
    result=await client.upload(input.operationId,input.filename,readFileSync(file),input.alt,input.caption??'');
  } else throw Error();
  process.stdout.write(JSON.stringify(result,null,2)+'\n');
} catch (error) {
  process.stderr.write(JSON.stringify({ok:false,code:error instanceof CmsBridgeError?error.code:'CLOUD_INPUT_INVALID',message:'Kiểm tra cấu hình/đầu vào riêng. Không in credentials hoặc lỗi thô. Với thao tác ghi chưa rõ kết quả, tra operation trước khi thử lại.'})+'\n');
  process.exitCode=1;
}
