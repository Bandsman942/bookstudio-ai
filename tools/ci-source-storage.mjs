/** Metadata-only storage double for disposable HTTP CI. Never import in the app.
 * No source binary or antivirus verdict exists in this fixture. */
import {readFile} from 'node:fs/promises';
if(process.env.SUPABASE_URL!=='https://bookstudio-ci.supabase.co'||process.env.SUPABASE_STORAGE_BUCKET!=='ci-sources'||!process.env.E2E_DOCX_STORAGE_REGISTRY)throw Error('CI_STORAGE_FIXTURE_SCOPE_INVALID');
const originalFetch=globalThis.fetch;
globalThis.fetch=async(input,init)=>{
 const url=String(input instanceof Request?input.url:input);
 if(new URL(url).hostname!=='bookstudio-ci.supabase.co')return originalFetch(input,init);
 if(url!=='https://bookstudio-ci.supabase.co/storage/v1/object/list/ci-sources'||init?.method!=='POST')throw Error('CI_SOURCE_BINARY_ACCESS_FORBIDDEN');
 const body=JSON.parse(init.body);
 if(!/^books\/[0-9a-f-]{36}\/$/.test(body.prefix))throw Error('CI_STORAGE_PREFIX_INVALID');
 const registered=JSON.parse(await readFile(process.env.E2E_DOCX_STORAGE_REGISTRY,'utf8').catch(e=>{if(e.code==='ENOENT')return '[]';throw e;}));
 if(!registered.includes(body.prefix.slice(6,-1)))return Response.json([]);
 return Response.json([{name:'123e4567-e89b-42d3-a456-426614174000-test.docx',metadata:{size:512,mimetype:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'},created_at:'2026-12-04T00:00:00Z'}]);
};
