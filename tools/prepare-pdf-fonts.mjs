import {createHash} from 'node:crypto';
import {mkdir,readFile,writeFile,rename,rm} from 'node:fs/promises';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

// Pinned upstream OFL asset. Never download fonts while rendering a manuscript.
const target=fileURLToPath(new URL('../apps/web/assets/fonts/NotoSansMath-Regular.ttf',import.meta.url));
const expected='7e505c9bad286732f4d6daf0165e6b6cbbe57079';
const size=1015396;
const source='https://raw.githubusercontent.com/google/fonts/dbd1ab6e65dc59bcda3ca8de9fd372f58f98e0af/ofl/notosansmath/NotoSansMath-Regular.ttf';
function valid(bytes){
 return bytes.length===size&&createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')===expected;
}
let existing;
try{existing=await readFile(target);}catch(error){if(error.code!=='ENOENT')throw error;}
if(existing&&valid(existing)){console.log('PDF math font verified (cache)');process.exit(0);}
const response=await fetch(source,{redirect:'error',signal:AbortSignal.timeout(45000)});
if(!response.ok)throw new Error('PDF font preparation HTTP '+response.status);
const reader=response.body.getReader(),chunks=[];let length=0;
try{
 for(;;){const {done,value}=await reader.read();if(done)break;length+=value.byteLength;if(length>size)throw new Error('PDF font exceeds pinned size');chunks.push(value);}
}finally{await reader.cancel().catch(()=>{});}
const bytes=Buffer.concat(chunks);
if(!valid(bytes))throw new Error('PDF font integrity mismatch');
await mkdir(dirname(target),{recursive:true});
const temp=join(dirname(target),'NotoSansMath-'+process.pid+'.tmp');
try{await writeFile(temp,bytes,{flag:'wx'});await rename(temp,target);}finally{await rm(temp,{force:true});}
console.log('PDF math font verified (pinned source)');
