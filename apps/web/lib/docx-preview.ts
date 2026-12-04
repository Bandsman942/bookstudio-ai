import {readWordDocument} from './docx-word-reader.ts';
import type {StructuredBlock} from './docx-reviewed-structure.ts';
import {unzipSync} from 'fflate';
import {DocxWarningLog,docxInventory,type DocxDiagnostic,type DocxReviewReport} from './docx-review-report.ts';
import release from '../../../release.json' with {type:'json'};
const MAX_ZIP_BYTES=20*1024*1024;
const MAX_UNCOMPRESSED_BYTES=64*1024*1024;
// Resource guard, not a text-preview limit. Oversized XML is rejected explicitly.
const MAX_DOC_XML_BYTES=24*1024*1024;
const MAX_REL_XML_BYTES=1024*1024;
const MAX_NUMBERING_XML_BYTES=2*1024*1024;
const MAX_ENTRIES=1500;
const MAX_PART_CHARS=9000;
const MAX_RATIO=400;

export type PreviewBlock=StructuredBlock;
export type DocxPreview={status:'PREVIEW_REVIEW_REQUIRED';blocks:PreviewBlock[];
  warnings:string[];diagnostics:DocxDiagnostic[];truncated:boolean;verifiedFidelity:false;readyForPublication:false};
export class DocxPreviewError extends Error{
  readonly code:string;
  constructor(code:string){super(code);this.code=code;this.name='DocxPreviewError';}
}
const fail=(code:string):never=>{throw new DocxPreviewError(code);};
type Entry={name:string;size:number;packed:number;method:number};

function readU16(view:DataView,offset:number){return view.getUint16(offset,true);}
function readU32(view:DataView,offset:number){return view.getUint32(offset,true);}
function decodeName(bytes:Uint8Array){
  try{return new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
  catch{return fail('DOCX_UNSAFE_ARCHIVE');}
}

/** Verify central ZIP directory budgets BEFORE any decompression. */
export function inspectDocxContainer(data:Uint8Array):Entry[]{
  if(data.byteLength<22||data.byteLength>MAX_ZIP_BYTES||data[0]!==0x50||
     data[1]!==0x4b||data[2]!==0x03||data[3]!==0x04)fail('DOCX_INVALID_CONTAINER');
  const view=new DataView(data.buffer,data.byteOffset,data.byteLength);
  let eocd=-1;
  for(let i=data.length-22;i>=Math.max(0,data.length-65557);i--){
    if(readU32(view,i)===0x06054b50&&i+22+readU16(view,i+20)===data.length){eocd=i;break;}
  }
  if(eocd<0)fail('DOCX_INVALID_CONTAINER');
  const count=readU16(view,eocd+10),cdSize=readU32(view,eocd+12),cdStart=readU32(view,eocd+16);
  if(readU16(view,eocd+4)!==0||readU16(view,eocd+6)!==0||
     readU16(view,eocd+8)!==count||!count||count>MAX_ENTRIES||
     count===0xffff||cdSize===0xffffffff||cdStart===0xffffffff||
     cdStart+cdSize>eocd)fail('DOCX_ARCHIVE_LIMIT');
  let pos=cdStart,total=0;
  const entries:Entry[]=[];const seen=new Set<string>();
  for(let i=0;i<count;i++){
    if(pos+46>cdStart+cdSize||readU32(view,pos)!==0x02014b50)fail('DOCX_INVALID_CONTAINER');
    const flags=readU16(view,pos+8),method=readU16(view,pos+10);
    const packed=readU32(view,pos+20),size=readU32(view,pos+24);
    const nlen=readU16(view,pos+28),elen=readU16(view,pos+30),clen=readU16(view,pos+32);
    const localOffset=readU32(view,pos+42),external=readU32(view,pos+38);
    const end=pos+46+nlen+elen+clen;
    if(end>cdStart+cdSize||!nlen||localOffset>=cdStart)fail('DOCX_INVALID_CONTAINER');
    const name=decodeName(data.subarray(pos+46,pos+46+nlen));
    const lower=name.toLowerCase();
    if(!name||name.startsWith('/')||name.includes('\\')||name.includes(':')||
       name.includes('\0')||name.split('/').includes('..')||name.split('/').includes('.')||
       seen.has(lower)||(!name.endsWith('/')&&/\/$/.test(name))||
       (external>>>16&0xf000)===0xa000)fail('DOCX_UNSAFE_ARCHIVE');
    seen.add(lower);
    if(flags&1||![0,8].includes(method))fail('DOCX_UNSAFE_ARCHIVE');
    if(packed===0xffffffff||size===0xffffffff||packed===0&&size>0 || packed>0&&size/packed>MAX_RATIO)fail('DOCX_ARCHIVE_LIMIT');
    total+=size;
    if(total>MAX_UNCOMPRESSED_BYTES)fail('DOCX_ARCHIVE_LIMIT');
    if((name.endsWith('.xml')||name.endsWith('.rels'))&&size>MAX_DOC_XML_BYTES)
      fail('DOCX_ARCHIVE_LIMIT');
    if(lower.includes('vbaproject')||/\.(exe|dll|js|vbs|ps1|bin)$/.test(lower))
      fail('DOCX_ACTIVE_CONTENT');
    entries.push({name,size,packed,method});pos=end;
  }
  if(pos!==cdStart+cdSize)fail('DOCX_INVALID_CONTAINER');
  const names=new Set(entries.map(e=>e.name));
  if(!names.has('word/document.xml')||!names.has('[Content_Types].xml'))fail('DOCX_NOT_WORD');
  if(entries.find(e=>e.name==='word/document.xml')!.size>MAX_DOC_XML_BYTES)fail('DOCX_ARCHIVE_LIMIT');
  if((entries.find(e=>e.name==='word/_rels/document.xml.rels')?.size??0)>MAX_REL_XML_BYTES)
    fail('DOCX_ARCHIVE_LIMIT');
  if((entries.find(e=>e.name==='word/numbering.xml')?.size??0)>MAX_NUMBERING_XML_BYTES)fail('DOCX_ARCHIVE_LIMIT');
  for(const name of ['word/styles.xml','word/footnotes.xml'])if((entries.find(e=>e.name===name)?.size??0)>2*1024*1024)fail('DOCX_ARCHIVE_LIMIT');
  return entries;
}
function safeXml(bytes:Uint8Array){
  if(bytes.length>MAX_DOC_XML_BYTES)fail('DOCX_ARCHIVE_LIMIT');
  let xml:string;
  try{xml=new TextDecoder('utf-8',{fatal:true}).decode(bytes);}
  catch{return fail('DOCX_INVALID_XML');}
  if(/<!\s*(DOCTYPE|ENTITY)/i.test(xml))fail('DOCX_UNSAFE_XML');
  if(typeof DOMParser==='undefined')fail('DOCX_BROWSER_ONLY');
  const doc=new DOMParser().parseFromString(xml,'application/xml');
  if(doc.getElementsByTagName('parsererror').length||
     doc.getElementsByTagNameNS('*','parsererror').length)fail('DOCX_INVALID_XML');
  return doc;
}
/** Keep all source characters, splitting only for safe individual chapter-block budgets. */
export function paragraphPieces(text:string):string[]{
  const pieces:string[]=[];
  for(let start=0;start<text.length;){
    let end=Math.min(text.length,start+MAX_PART_CHARS);
    // Keep UTF-16 surrogate pairs together for emoji and rare scripts.
    if(end<text.length&&end>start&&/^[\uDC00-\uDFFF]$/.test(text[end]))end--;
    if(end===start)end=Math.min(text.length,start+2);
    pieces.push(text.slice(start,end));start=end;
  }
  return pieces;
}
/** This is a readable advisory preview, NOT a fidelity-verified Word conversion. */
export function previewDocx(data:Uint8Array):DocxPreview{
  const entries=inspectDocxContainer(data),allowed=new Set([
    'word/document.xml','word/_rels/document.xml.rels','word/numbering.xml','word/styles.xml','word/footnotes.xml','[Content_Types].xml'
  ]);
  let files:Record<string,Uint8Array>;
  try{files=unzipSync(data,{filter:entry=>allowed.has(entry.name)&&
    entry.originalSize<=MAX_DOC_XML_BYTES});}
  catch{return fail('DOCX_CORRUPTED');}
  if(!files['word/document.xml']||!files['[Content_Types].xml'])fail('DOCX_NOT_WORD');
  const types=safeXml(files['[Content_Types].xml']);
  if(types.documentElement.localName!=='Types')fail('DOCX_NOT_WORD');
  const typeText=new TextDecoder().decode(files['[Content_Types].xml']);
  if(/macroEnabled|vbaproject/i.test(typeText))fail('DOCX_ACTIVE_CONTENT');
  const warnings=new DocxWarningLog();
  if(entries.some(e=>e.name.startsWith('word/media/')))warnings.add('IMAGES_PRESENT');
  if(entries.some(e=>e.name==='word/endnotes.xml'))warnings.add('ENDNOTES_NOT_RENDERED');
  const docs:Record<string,Document>={};
  for(const [name,bytes] of Object.entries(files))if(name!=='[Content_Types].xml')docs[name]=safeXml(bytes);
  let blocks:PreviewBlock[];
  try{blocks=readWordDocument(docs,warnings,paragraphPieces);}
  catch(error){return fail(error instanceof Error?error.message:'DOCX_INVALID_XML');}
  return {status:'PREVIEW_REVIEW_REQUIRED',blocks,warnings:[...warnings].sort(),diagnostics:warnings.snapshot(),
    truncated:false,verifiedFidelity:false,readyForPublication:false};
}
/** One local parse binds report and inventory to the same source bytes.
 * A hash identifies bytes; it is never an antivirus or fidelity attestation. */
export async function reviewDocx(data:Uint8Array):Promise<{preview:DocxPreview;report:DocxReviewReport}>{
 if(data.byteLength>MAX_ZIP_BYTES)fail('DOCX_ARCHIVE_LIMIT');
 const source=Uint8Array.from(data),preview=previewDocx(source);let sha256:string|null=null;
 try{
  if(globalThis.crypto?.subtle){const digest=await crypto.subtle.digest('SHA-256',source.buffer);sha256=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');}
 }catch{/* Unsupported crypto does not disable the established import flow. */}
 return {preview,report:{schemaVersion:1,engine:'bookstudio-docx-preview',appVersion:release.version,
  status:'PREVIEW_REVIEW_REQUIRED',source:{byteLength:source.byteLength,sha256,sha256Status:sha256?'COMPUTED':'UNAVAILABLE'},
  inventory:docxInventory(preview.blocks),diagnostics:preview.diagnostics,pages:null,chapters:null,
  verifiedFidelity:false,readyForPublication:false,scope:'LOCAL_PREVIEW_ONLY',securityValidation:'NOT_ASSESSED'}};
}
