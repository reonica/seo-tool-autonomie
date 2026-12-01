import test from 'node:test';
import assert from 'node:assert/strict';
import { CmsHttpClient } from '../extensions/cms-http/dist/index.js';
import { auditTags } from '../core-engine/dist/index.js';
const config={endpoint:'https://example.com/cms/seonomie.php',expectedSiteUrl:'https://example.com',token:'x'.repeat(40)};
const reply=value=>new Response(JSON.stringify({protocol:1,siteUrl:'https://example.com',ok:true,...value}),{status:200});
test('cloud connector verifies destination before writing and never follows redirects',async()=>{
  const calls=[];const client=new CmsHttpClient(config,async(url,options)=>{
    calls.push({action:new URL(url).searchParams.get('action'),options});
    return reply(calls.length===1?{capabilities:{draftSave:true,publish:false}}:{record:{id:'demo',status:'draft'}});
  });
  await client.saveDraft('demo-operation','posts',{title:'Bài mẫu',slug:'bai-mau',status:'draft',tags:[]});
  assert.deepEqual(calls.map(x=>x.action),['capabilities','draft-save']);
  assert.equal(calls[1].options.redirect,'error');
  assert.equal(JSON.parse(calls[1].options.body).record.status,'draft');
  assert.throws(()=>new CmsHttpClient({...config,endpoint:'https://elsewhere.example/cms/seonomie.php'}),e=>e.code==='CMS_CONFIG_INVALID');
});
test('mutations fail on publication, too many tags, or wrong site identity',async()=>{
  const client=new CmsHttpClient(config,async()=>reply({siteUrl:'https://other.example',capabilities:{draftSave:true,publish:false}}));
  await assert.rejects(client.saveDraft('demo-operation','posts',{status:'published',tags:[]}),e=>e.code==='CMS_DRAFT_INVALID');
  await assert.rejects(client.saveDraft('demo-operation','posts',{status:'draft',tags:Array(6).fill('tag')}),e=>e.code==='CMS_DRAFT_INVALID');
  await assert.rejects(client.saveDraft('demo-operation','posts',{status:'draft',tags:[]}),e=>e.code==='CMS_IDENTITY_MISMATCH');
});
test('network timeout after write is ambiguous and requires operation lookup instead of automatic retry',async()=>{
  const calls=[];const client=new CmsHttpClient(config,async url=>{
    const action=new URL(url).searchParams.get('action');calls.push(action);
    if(action==='capabilities')return reply({capabilities:{draftSave:true,publish:false}});
    if(action==='draft-save')throw new Error('private credentials must not leak');
    return reply({receipt:{record:{id:'existing'}}});
  });
  await assert.rejects(client.saveDraft('demo-operation','posts',{status:'draft',tags:[]}),e=>e.code==='CMS_WRITE_AMBIGUOUS'&&!e.message.includes('private'));
  assert.equal((await client.operation('demo-operation')).receipt.record.id,'existing');
  assert.deepEqual(calls,['capabilities','draft-save','operation']);
});
test('cloud media input preserves short names and rejects traversal or long alt before network',async()=>{
  const client=new CmsHttpClient(config,async()=>{throw Error('network must not be reached');});
  await assert.rejects(client.upload('demo-operation','../secret.png',new Uint8Array([1]),'Ảnh mẫu'),e=>e.code==='CMS_MEDIA_INVALID');
  await assert.rejects(client.upload('demo-operation','anh-mau.png',new Uint8Array([1]),'một hai ba bốn năm sáu bảy tám chín'),e=>e.code==='CMS_MEDIA_INVALID');
});
test('tags reuse site labels, flag new labels and refuse duplicates or more than five',()=>{
  assert.deepEqual(auditTags(['  Chủ  đề A '],['Chủ đề A']).canonicalTags,['Chủ đề A']);
  assert.equal(auditTags(['Chủ đề mới'],['Chủ đề A']).status,'REVIEW_REQUIRED');
  assert.equal(auditTags(['Chủ đề A','chủ đề a'],['Chủ đề A']).status,'FAIL');
  assert.equal(auditTags(['A','B','C','D','E','F'],['A','B','C','D','E','F']).status,'FAIL');
});
test('cloud checkpoints carry expected version and job scope; server errors after write remain ambiguous',async()=>{
  const calls=[];const client=new CmsHttpClient(config,async(url,options)=>{
    const action=new URL(url).searchParams.get('action');calls.push({action,options});
    if(action==='capabilities')return reply({capabilities:{draftSave:true,publish:false,checkpoints:true}});
    if(action==='checkpoint-put')return reply({checkpoint:{jobId:'sample-job',name:'strategy',version:1,artifact:{status:'WAITING_USER'}}});
    return reply({checkpoint:null});
  });
  await client.saveCheckpoint('checkpoint-op','sample-job','strategy',0,{status:'WAITING_USER'});
  assert.equal(JSON.parse(calls[1].options.body).expectedVersion,0);
  assert.equal((await client.checkpoint('sample-job','strategy')).checkpoint,null);
  await assert.rejects(client.saveCheckpoint('checkpoint-op','sample-job','strategy',-1,{}),e=>e.code==='CMS_INPUT_INVALID');
  const failed=new CmsHttpClient(config,async url=>new URL(url).searchParams.get('action')==='capabilities'?reply({capabilities:{draftSave:true,publish:false}}):new Response(JSON.stringify({protocol:1,siteUrl:'https://example.com',ok:false,code:'CMS_FAILURE'}),{status:500}));
  await assert.rejects(failed.saveDraft('draft-operation','posts',{status:'draft',tags:[]}),e=>e.code==='CMS_WRITE_AMBIGUOUS');
});
