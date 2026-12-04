import {assertValidDocument,plainText,safeExternalHref,editorialNote,planTableGrid} from '@bookstudio/domain';
import {validateDocxSpans,type DocxSpan} from './docx-inline-formatting.ts';
import {validateReviewedLayout,type ReviewedLayout} from './docx-paragraph-layout.ts';
import {validateReviewedList,type ReviewedList} from './docx-list-format.ts';
import {typographyMarks} from './docx-typography.ts';
export type ReviewedLink={from:number;to:number;href:string};
export type ReviewedNote={at:number;body:string};
export type TextBlock={kind:'paragraph'|'heading';text:string;style?:string;headingLevel?:1|2|3;spans?:DocxSpan[];layout?:ReviewedLayout;list?:ReviewedList;links?:ReviewedLink[];notes?:ReviewedNote[]};
export type TableCell={header?:boolean;colspan:number;rowspan:number;paragraphs:TextBlock[]};
export type TableBlock={kind:'table';text:string;style?:string;rows:TableCell[][];spans?:never;layout?:never;list?:never;headingLevel?:never;links?:never;notes?:never};
export type StructuredBlock=TextBlock|TableBlock;
export type JsonNode={type:string;attrs?:Record<string,unknown>;text?:string;marks?:{type:string;attrs?:Record<string,unknown>}[];content?:JsonNode[]};
const invalid=():never=>{throw Error('DOCX_BLOCKS_INVALID');};
const boundary=(s:string,n:number)=>Number.isSafeInteger(n)&&n>=0&&n<=s.length&&!(n>0&&n<s.length&&/[\uDC00-\uDFFF]/.test(s[n])&&/[\uD800-\uDBFF]/.test(s[n-1]));
export function reviewedInline(block:TextBlock):JsonNode[]{
 const text=block.text,spans=validateDocxSpans(text,block.spans),links=block.links===undefined?[]:block.links,notes=block.notes===undefined?[]:block.notes;
 if(!Array.isArray(links)||links.length>128||!Array.isArray(notes)||notes.length>200)invalid();
 let last=0;
 for(const link of links){
  if(!link||Object.keys(link).some(k=>!['from','to','href'].includes(k))||!boundary(text,link.from)||!boundary(text,link.to)||link.from<last||link.to<=link.from||safeExternalHref(link.href)===null)invalid();
  last=link.to;
 }
 last=0;
 for(const note of notes){
  if(!note||Object.keys(note).some(k=>!['at','body'].includes(k))||!boundary(text,note.at)||note.at<last)invalid();
  editorialNote({kind:'note',body:note.body});last=note.at;
 }
 const cuts=[...new Set([0,text.length,...spans.flatMap(s=>[s.from,s.to]),...links.flatMap(l=>[l.from,l.to]),...notes.map(n=>n.at)])].sort((a,b)=>a-b);
 const nodes:JsonNode[]=[];let ni=0,si=0,li=0;
 for(let i=0;i<cuts.length;i++){
  const at=cuts[i];
  while(ni<notes.length&&notes[ni].at===at)nodes.push({type:'editorialNote',attrs:{kind:'note',body:notes[ni++].body}});
  const to=cuts[i+1];if(to===undefined||to<=at)continue;
  while(si<spans.length&&spans[si].to<=at)si++;
  while(li<links.length&&links[li].to<=at)li++;
  const marks:{type:string;attrs?:Record<string,unknown>}[]=(spans[si]?.from<=at?spans[si].marks:[]).map(type=>({type}));
  if(spans[si]?.from<=at)marks.push(...typographyMarks(spans[si].format));
  if(links[li]?.from<=at)marks.push({type:'link',attrs:{href:links[li].href}});
  nodes.push({type:'text',text:text.slice(at,to),...(marks.length?{marks}:{})});
 }
 return nodes;
}
export function textBlockNode(block:TextBlock,inCell=false):JsonNode{
 if(Object.keys(block).some(k=>!['kind','text','style','headingLevel','spans','layout','list','links','notes'].includes(k)))invalid();
 if(block.style!==undefined&&(typeof block.style!=='string'||block.style.length>70))invalid();
 if(!block||!['heading','paragraph'].includes(block.kind)||typeof block.text!=='string'||block.text.length>10000||(!block.text.trim()&&!inCell&&!block.notes?.length))invalid();
 if(block.headingLevel!==undefined&&(block.kind!=='heading'||![1,2,3].includes(block.headingLevel)))invalid();
 const layout=validateReviewedLayout(block.layout),list=validateReviewedList(block.list);
 if(list&&(block.spans??[]).some(s=>s.format?.fontFamily!==undefined||s.format?.fontSize!==undefined))invalid();
 if(list&&(block.kind!=='paragraph'||Object.keys(layout).length)||inCell&&(block.kind!=='paragraph'||list||Object.keys(layout).length||block.headingLevel!==undefined))invalid();
 const attrs={...(block.kind==='heading'?{level:block.headingLevel??2}:{}),...layout};
 return {type:block.kind,...(Object.keys(attrs).length?{attrs}:{}),content:reviewedInline(block)};
}
export function tableBlockNode(block:TableBlock):JsonNode{
 if(!block||Object.keys(block).some(k=>!['kind','text','style','rows'].includes(k))||!Array.isArray(block.rows)||!block.rows.length||block.rows.length>100)invalid();
 if(block.style!==undefined&&(typeof block.style!=='string'||block.style.length>70))invalid();
 let cells=0;
 const node:JsonNode={type:'table',content:block.rows.map(row=>{
  if(!Array.isArray(row)||row.length>20)invalid();
  return {type:'tableRow',content:row.map(cell=>{
   if(!cell||Object.keys(cell).some(k=>!['header','colspan','rowspan','paragraphs'].includes(k))||!Number.isSafeInteger(cell.colspan)||cell.colspan<1||!Number.isSafeInteger(cell.rowspan)||cell.rowspan<1||(cell.header!==undefined&&typeof cell.header!=='boolean')||!Array.isArray(cell.paragraphs)||!cell.paragraphs.length||cell.paragraphs.length>200||++cells>1000)invalid();
   return {type:cell.header?'tableHeader':'tableCell',attrs:{colspan:cell.colspan,rowspan:cell.rowspan},content:cell.paragraphs.map(p=>textBlockNode(p,true))};
  })};
 })};
 planTableGrid(node);assertValidDocument({type:'doc',content:[node]});
 if(block.text!==plainText({type:'doc',content:[node]}))invalid();
 return node;
}
/** Recursive accounting includes cells and note bodies, even though a table is atomic. */
export function blockBudget(block:StructuredBlock){
 const texts=block.kind==='table'?block.rows.flatMap(row=>row.flatMap(cell=>cell.paragraphs)):[block];
 return {blocks:Math.max(1,texts.length),notes:texts.reduce((n,p)=>n+(p.notes?.length??0),0),chars:texts.reduce((n,p)=>n+p.text.length+(p.notes??[]).reduce((n,x)=>n+x.body.length,0),0),spans:texts.reduce((n,p)=>n+(p.spans?.length??0)+(p.links?.length??0)+(p.notes?.length??0),0)};
}
/** Stack is local to one chapter. Every nested level must have a real parent. */
export function structuredBlockNodes(blocks:StructuredBlock[]):JsonNode[]{
 const roots:JsonNode[]=[],stack:{list:ReviewedList;node:JsonNode;item:JsonNode}[]=[];
 for(const block of blocks){
  if(block.kind==='table'){roots.push(tableBlockNode(block));stack.length=0;continue;}
  const node=textBlockNode(block),list=validateReviewedList(block.list);
  if(!list){roots.push(node);stack.length=0;continue;}
  const depth=list.depth??0;if(depth>stack.length)invalid();
  stack.length=Math.min(stack.length,depth+1);
  const current=stack[depth];
  if(list.continuation){
   if(!current||current.list.group!==list.group||current.list.kind!==list.kind||current.list.ordinal!==list.ordinal)invalid();
   current.item.content!.push(node);continue;
  }
  const continuous=current&&current.list.kind===list.kind&&current.list.group===list.group&&current.list.ordinal+1===list.ordinal;
  let listNode=current?.node;
  if(!continuous){
   listNode={type:list.kind==='decimal'?'orderedList':'bulletList',...(list.kind==='decimal'?{attrs:{start:list.ordinal}}:{}),content:[]};
   (depth===0?roots:stack[depth-1].item.content!).push(listNode);
  }
  const item:JsonNode={type:'listItem',content:[node]};listNode!.content!.push(item);
  stack[depth]={list,node:listNode!,item};
 }
 return roots;
}
