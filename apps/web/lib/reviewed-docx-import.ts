import {blockBudget,structuredBlockNodes,type StructuredBlock,type JsonNode} from './docx-reviewed-structure.ts';
import {assertValidDocument,normalizeTitle,plainText} from '@bookstudio/domain';
import {MAX_DOCX_SPANS_PER_BATCH} from './docx-inline-formatting.ts';
// Self-contained validation also runs in Node's strip-types unit runner.
const STORED=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}-[a-z0-9][a-z0-9._-]{0,95}$/i;
const isStoredName=(name:string)=>STORED.test(name)&&!name.includes('..');

const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export type ReviewedBlock=StructuredBlock;
export type ReviewedDocxImport={
  title:string;sourceName:string;operationId:string;
  content:{type:'doc';content:Array<Record<string,unknown>>};text:string;
};
export class ReviewedImportError extends Error {
 readonly code:string;
 constructor(code:string){super(code);this.code=code;this.name='ReviewedImportError';}
}
const reject=(code:string):never=>{throw new ReviewedImportError(code);};

/** Only explicitly reviewed structured blocks become validated Tiptap JSON. */
export function prepareReviewedDocxImport(value:unknown):ReviewedDocxImport{
  if(!value||typeof value!=='object'||Array.isArray(value))reject('DOCX_REVIEW_INVALID');
  const x=value as Record<string,unknown>;
  if(x.confirm!=='IMPORT_REVIEWED_DOCX'||x.acknowledged!==true)reject('DOCX_REVIEW_REQUIRED');
  if(x.truncated!==false)reject('DOCX_PREVIEW_TRUNCATED');
  const sourceName=x.sourceName;
  if(typeof sourceName!=='string'||!isStoredName(sourceName)||!sourceName.toLowerCase().endsWith('.docx'))
    reject('DOCX_SOURCE_INVALID');
  const operationId=x.operationId;
  if(typeof operationId!=='string'||!UUID.test(operationId))reject('DOCX_OPERATION_INVALID');
  let title:string;
  try{title=normalizeTitle(x.title);}catch{return reject('TITLE_INVALID');}
  const blocks=x.blocks;
  if(!Array.isArray(blocks)||!blocks.length||blocks.length>200)reject('DOCX_BLOCKS_INVALID');
  let chars=0,spanCount=0,blockCount=0;
  let content:{type:'doc';content:JsonNode[]};
  try{
    for(const block of blocks as unknown[]){
      if(!block||typeof block!=='object'||Array.isArray(block))reject('DOCX_BLOCKS_INVALID');
      const budget=blockBudget(block as StructuredBlock);
      chars+=budget.chars;spanCount+=budget.spans;blockCount+=budget.blocks;
      if(chars>100000||spanCount>MAX_DOCX_SPANS_PER_BATCH)reject('DOCX_TEXT_TOO_LARGE');
      if(blockCount>200)reject('DOCX_BLOCKS_INVALID');
    }
    content={type:'doc',content:structuredBlockNodes(blocks as StructuredBlock[])};
  }catch(e){if(e instanceof ReviewedImportError)throw e;return reject('DOCX_BLOCKS_INVALID');}
  try{assertValidDocument(content);}catch{return reject('DOCX_TEXT_TOO_LARGE');}
  const text=plainText(content);
  if(!text.trim())reject('DOCX_BLOCKS_INVALID');
  return {title,sourceName:sourceName as string,operationId:operationId as string,content,text};
}
