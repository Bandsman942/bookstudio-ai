import {validateDocxTypography,type DocxTypography} from './docx-typography.ts';
export const DOCX_MARKS=['bold','italic','underline','strike'] as const;
export type DocxMark=typeof DOCX_MARKS[number];
export type DocxSpan={from:number;to:number;marks:DocxMark[];format?:DocxTypography};
export const MAX_DOCX_SPANS_PER_BLOCK=128;
export const MAX_DOCX_SPANS_PER_BATCH=2000;
export const MAX_DOCX_PREVIEW_SPANS=120000;
const invalid=()=>{throw Error('DOCX_BLOCKS_INVALID');};
const boundary=(text:string,n:number)=>!(n>0&&n<text.length&&text.charCodeAt(n)>=0xdc00&&text.charCodeAt(n)<=0xdfff&&text.charCodeAt(n-1)>=0xd800&&text.charCodeAt(n-1)<=0xdbff);
/** Normalize only explicitly supported Word direct properties, never CSS/HTML. */
export function directDocxMarks(properties:readonly {name:string;value:string|null}[]){
 const marks=new Set<DocxMark>();let unsupported=false;
 for(const {name,value} of properties){
   const mark=({b:'bold',i:'italic',u:'underline',strike:'strike'} as Record<string,DocxMark>)[name];
   if(!DOCX_MARKS.includes(mark)){unsupported=true;continue;}
   const v=value?.toLowerCase()??null;
   if(['0','false','off','none'].includes(v??'')){marks.delete(mark);continue;}
   if(name==='u'?v==='single':v===null||['1','true','on'].includes(v)){marks.add(mark);continue;}
   unsupported=true;marks.delete(mark);
 }
 return {marks:DOCX_MARKS.filter(mark=>marks.has(mark)),unsupported};
}
export function appendDocxSpan(spans:DocxSpan[],from:number,to:number,marks:DocxMark[],format?:DocxTypography){
 if((!marks.length&&!format)||to<=from)return;
 const last=spans.at(-1);
 if(last&&last.to===from&&last.marks.join(',')===marks.join(',')&&JSON.stringify(last.format)===JSON.stringify(format))last.to=to;
 else spans.push({from,to,marks,...(format?{format}:{})});
}
export function sliceDocxSpans(spans:readonly DocxSpan[],from:number,to:number){
 let low=0,high=spans.length;
 while(low<high){const mid=Math.floor((low+high)/2);if(spans[mid].to<=from)low=mid+1;else high=mid;}
 const result:DocxSpan[]=[];
 for(let i=low;i<spans.length&&spans[i].from<to;i++){
   const s=spans[i];result.push({from:Math.max(s.from,from)-from,to:Math.min(s.to,to)-from,marks:s.marks,...(s.format?{format:s.format}:{})});
 }
 return result;
}
/** Strict trust boundary for the browser-reviewed text and optional ranges. */
export function validateDocxSpans(text:string,value:unknown):DocxSpan[]{
 if(value===undefined)return [];
 if(!Array.isArray(value)||value.length>MAX_DOCX_SPANS_PER_BLOCK)return invalid();
 const out:DocxSpan[]=[];let previous=0;
 for(const item of value){
   if(!item||typeof item!=='object'||Array.isArray(item)||Object.keys(item).some(k=>!['from','to','marks','format'].includes(k)))return invalid();
   const {from,to,marks}=item;
   const format=validateDocxTypography(item.format);
   if(!Number.isSafeInteger(from)||!Number.isSafeInteger(to)||from<previous||to<=from||to>text.length||!boundary(text,from)||!boundary(text,to)||!Array.isArray(marks)||(!marks.length&&!format)||marks.length>4||marks.some(m=>!DOCX_MARKS.includes(m))||new Set(marks).size!==marks.length)return invalid();
   appendDocxSpan(out,from,to,DOCX_MARKS.filter(m=>marks.includes(m)),format);previous=to;
 }
 return out;
}
export function docxTextRuns(text:string,spans:readonly DocxSpan[]){
 const runs:{text:string;marks:DocxMark[];format?:DocxTypography}[]=[];let cursor=0;
 for(const span of spans){
   if(cursor<span.from)runs.push({text:text.slice(cursor,span.from),marks:[]});
   runs.push({text:text.slice(span.from,span.to),marks:span.marks,...(span.format?{format:span.format}:{})});cursor=span.to;
 }
 if(cursor<text.length)runs.push({text:text.slice(cursor),marks:[]});
 return runs;
}
