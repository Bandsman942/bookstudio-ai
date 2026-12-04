'use client';
import {unzipSync} from 'fflate';
import {wordListInteger,simpleWordList,nextReviewedList,type ReviewedList} from './docx-list-format.ts';
import {directWordLayout,type ReviewedLayout} from './docx-paragraph-layout.ts';
import {directDocxMarks,appendDocxSpan,sliceDocxSpans,MAX_DOCX_SPANS_PER_BLOCK,MAX_DOCX_PREVIEW_SPANS,type DocxSpan} from './docx-inline-formatting.ts';
import {wordHeadingLevel,isUnsupportedWordHeading,type ReviewedHeadingLevel} from './docx-heading-level.ts';

const WORD_NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const MAX_ZIP_BYTES=20*1024*1024;
const MAX_UNCOMPRESSED_BYTES=64*1024*1024;
// Resource guard, not a text-preview limit. Oversized XML is rejected explicitly.
const MAX_DOC_XML_BYTES=24*1024*1024;
const MAX_REL_XML_BYTES=1024*1024;
const MAX_NUMBERING_XML_BYTES=2*1024*1024;
const MAX_ENTRIES=1500;
const MAX_SAFE_BLOCKS=40000;
const MAX_PART_CHARS=9000;
const MAX_RATIO=400;

export type PreviewBlock={kind:'heading'|'paragraph';text:string;style:string;headingLevel?:ReviewedHeadingLevel;spans?:DocxSpan[];layout?:ReviewedLayout;list?:ReviewedList};
export type DocxPreview={status:'PREVIEW_REVIEW_REQUIRED';blocks:PreviewBlock[];
  warnings:string[];truncated:boolean;verifiedFidelity:false;readyForPublication:false};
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
    if(packed===0&&size>0 || packed>0&&size/packed>MAX_RATIO)fail('DOCX_ARCHIVE_LIMIT');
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
function getWordChildren(element:Element,tag:string){
  return Array.from(element.getElementsByTagNameNS(WORD_NS,tag));
}
function directChildren(element:Element,tag:string){return Array.from(element.children).filter(n=>n.namespaceURI===WORD_NS&&n.localName===tag);}
function directValue(element:Element,tag:string){const nodes=directChildren(element,tag);return nodes.length===1?nodes[0].getAttributeNS(WORD_NS,'val'):null;}
function parseNumbering(doc:Document){
 const definitions=new Map<number,ReturnType<typeof simpleWordList>>();
 if(doc.documentElement.localName!=='numbering'||doc.documentElement.namespaceURI!==WORD_NS)fail('DOCX_INVALID_XML');
 const abstracts=new Map<number,Element|null>();
 for(const node of directChildren(doc.documentElement,'abstractNum')){
   const id=wordListInteger(node.getAttributeNS(WORD_NS,'abstractNumId'),true);if(id===null)continue;
   abstracts.set(id,abstracts.has(id)?null:node);
 }
 for(const node of directChildren(doc.documentElement,'num')){
   const id=wordListInteger(node.getAttributeNS(WORD_NS,'numId'));
   const aid=wordListInteger(directValue(node,'abstractNumId'),true);
   if(id===null)continue;
   const abstract=aid!==null?abstracts.get(aid):null;
   if(definitions.has(id)||!abstract){definitions.set(id,null);continue;}
   const levels=directChildren(abstract,'lvl').filter(n=>n.getAttributeNS(WORD_NS,'ilvl')==='0');
   if(levels.length!==1){definitions.set(id,null);continue;}
   const level=levels[0];
   definitions.set(id,simpleWordList({
     format:directValue(level,'numFmt'),pattern:directValue(level,'lvlText'),start:directValue(level,'start'),
     overridden:directChildren(node,'lvlOverride').length>0,
     linked:['numStyleLink','styleLink'].some(tag=>directChildren(abstract,tag).length>0)||['pStyle','lvlPicBulletId','isLgl'].some(tag=>directChildren(level,tag).length>0)
   }));
 }
 return definitions;
}
function paragraphText(p:Element,warnings:Set<string>){
  let offset=0;const pieces:string[]=[],spans:DocxSpan[]=[];
  for(const t of getWordChildren(p,'t')){
    const text=t.textContent||'';
    let run=t.parentElement;
    while(run&&run!==p&&!(run.namespaceURI===WORD_NS&&run.localName==='r'))run=run.parentElement;
    const props=run&&run!==p?Array.from(run.children).find(el=>el.namespaceURI===WORD_NS&&el.localName==='rPr'):undefined;
    if(props){
      const direct=directDocxMarks(Array.from(props.children).filter(el=>el.namespaceURI===WORD_NS).map(el=>({name:el.localName,value:el.getAttributeNS(WORD_NS,'val')})));
      if(direct.unsupported)warnings.add('INLINE_FORMAT_REVIEW');
      appendDocxSpan(spans,offset,offset+text.length,direct.marks);
      if(spans.length>MAX_DOCX_PREVIEW_SPANS)fail('DOCX_ARCHIVE_LIMIT');
    }
    pieces.push(text);offset+=text.length;
  }
  return {text:pieces.join(''),spans};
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
    'word/document.xml','word/_rels/document.xml.rels','word/numbering.xml','[Content_Types].xml'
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
  const doc=safeXml(files['word/document.xml']);
  if(doc.documentElement.localName!=='document'||doc.documentElement.namespaceURI!==WORD_NS)
    fail('DOCX_NOT_WORD');
  const body=getWordChildren(doc.documentElement,'body')[0];
  if(!body)fail('DOCX_NOT_WORD');
  const warnings=new Set<string>();
  if(entries.some(e=>e.name==='word/styles.xml'))warnings.add('INHERITED_FORMAT_REVIEW');
  if(entries.some(e=>e.name.startsWith('word/media/')))warnings.add('IMAGES_PRESENT');
  if(entries.some(e=>e.name==='word/footnotes.xml'||e.name==='word/endnotes.xml'))
    warnings.add('NOTES_PRESENT');
  if(getWordChildren(body,'tbl').length)warnings.add('TABLES_NOT_RENDERED');
  if(getWordChildren(body,'ins').length||getWordChildren(body,'del').length)
    warnings.add('TRACKED_CHANGES_PRESENT');
  if(getWordChildren(body,'fldChar').length)warnings.add('FIELDS_NOT_EVALUATED');
  if(getWordChildren(body,'drawing').length)warnings.add('DRAWINGS_NOT_RENDERED');
  if(files['word/_rels/document.xml.rels']){
    const rels=safeXml(files['word/_rels/document.xml.rels']);
    if(Array.from(rels.getElementsByTagName('*')).some(el=>
      el.getAttribute('TargetMode')?.toLowerCase()==='external'))warnings.add('EXTERNAL_LINKS_PRESENT');
  }
  const numbering=files['word/numbering.xml']?parseNumbering(safeXml(files['word/numbering.xml'])):new Map<number,ReturnType<typeof simpleWordList>>();
  // A skipped table or container may consume a numbering instance. Do not
  // invent continuation numbers for that instance in the supported body.
  for(const p of getWordChildren(body,'p')){
    if(p.parentElement===body)continue;
    for(const prop of directChildren(p,'pPr'))for(const num of directChildren(prop,'numPr')){
      const id=wordListInteger(directValue(num,'numId'));
      if(id!==null&&numbering.has(id)){numbering.set(id,null);warnings.add('LIST_STRUCTURE_REVIEW');}
    }
  }
  const counts=new Map<number,number>();
  const blocks:PreviewBlock[]=[];let totalSpans=0;
  for(const child of Array.from(body.children)){
    if(child.namespaceURI!==WORD_NS||child.localName!=='p')continue;
    const formatted=paragraphText(child,warnings),fullText=formatted.text;
    const style=getWordChildren(child,'pStyle')[0]?.getAttributeNS(WORD_NS,'val')||'';
    const kind=/^(heading|titre)[\s_-]*[1-9]/i.test(style)?'heading':'paragraph';
    const headingLevel=wordHeadingLevel(style);
    if(isUnsupportedWordHeading(style))warnings.add('HEADING_LEVEL_UNSUPPORTED');
    const pPr=Array.from(child.children).find(el=>el.namespaceURI===WORD_NS&&el.localName==='pPr');
    const numPr=pPr?directChildren(pPr,'numPr'):[];
    let list:ReviewedList|undefined;
    if(numPr.length){
      const group=wordListInteger(directValue(numPr[0],'numId'),true);
      const levels=directChildren(numPr[0],'ilvl');
      const level=levels.length===0?'0':directValue(numPr[0],'ilvl');
      const def=group!==null&&group>0?numbering.get(group):undefined;
      if(numPr.length===1&&group===0){/* explicit numbering removal */}
      else if(numPr.length===1&&group!==null&&group>0&&level==='0'&&def&&Array.from(numPr[0].children).every(n=>n.namespaceURI===WORD_NS&&['numId','ilvl'].includes(n.localName))){
        list=nextReviewedList(group,def,counts);
        if(def.normalizedBullet)warnings.add('LIST_BULLET_NORMALIZED');
        if(!list)warnings.add('LIST_STRUCTURE_REVIEW');
      }else warnings.add('LIST_STRUCTURE_REVIEW');
    }
    if(!fullText.trim()){if(list)warnings.add('LIST_STRUCTURE_REVIEW');continue;}
    const direct=directWordLayout(pPr?Array.from(pPr.children).filter(el=>el.namespaceURI===WORD_NS&&el.localName!=='numPr').map(el=>({
      name:el.localName,attrs:Object.fromEntries(Array.from(el.attributes).filter(a=>a.namespaceURI===WORD_NS).map(a=>[a.localName,a.value]))
    })):[]);
    if(direct.unsupported)warnings.add('PARAGRAPH_LAYOUT_REVIEW');
    const pieces=paragraphPieces(fullText);
    if(pieces.length>1)warnings.add('LONG_PARAGRAPH_SEGMENTED');
    if(list&&(kind==='heading'||pieces.length!==1||Object.keys(direct.layout).length)){warnings.add('LIST_STRUCTURE_REVIEW');list=undefined;}
    let pieceOffset=0;
    for(const piece of pieces){
      const spans=sliceDocxSpans(formatted.spans,pieceOffset,pieceOffset+piece.length);pieceOffset+=piece.length;
      totalSpans+=spans.length;
      if(spans.length>MAX_DOCX_SPANS_PER_BLOCK||totalSpans>MAX_DOCX_PREVIEW_SPANS)fail('DOCX_ARCHIVE_LIMIT');
      if(blocks.length>=MAX_SAFE_BLOCKS)fail('DOCX_ARCHIVE_LIMIT');
      blocks.push({kind:kind==='heading'&&pieces.length===1?'heading':'paragraph',
        text:piece,style:style.slice(0,70),...(list?{list}:{}),...(Object.keys(direct.layout).length?{layout:direct.layout}:{}),...(spans.length?{spans}:{}),...(kind==='heading'&&pieces.length===1&&headingLevel!==null?{headingLevel}:{})});
    }
  }
  // No arbitrary "200 paragraphs / 100k chars" truncation: all supported body
  // paragraphs are included or the entire preview fails explicitly.
  if(!blocks.length)warnings.add('NO_SIMPLE_TEXT_FOUND');
  return {status:'PREVIEW_REVIEW_REQUIRED',blocks,warnings:[...warnings].sort(),
    truncated:false,verifiedFidelity:false,readyForPublication:false};
}
