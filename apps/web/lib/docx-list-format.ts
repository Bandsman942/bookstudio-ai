export type ReviewedList={kind:'bullet'|'decimal';group:number;ordinal:number;depth?:number;continuation?:boolean};
const MAX_GROUP=2147483647;
export const MAX_LIST_ORDINAL=1000000;
const validInteger=(n:unknown,max:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=1&&n<=max;
export function validateReviewedList(value:unknown):ReviewedList|undefined{
 if(value===undefined)return undefined;
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('DOCX_BLOCKS_INVALID');
 const x=value as Record<string,unknown>;
 if(Object.keys(x).some(k=>!['kind','group','ordinal','depth','continuation'].includes(k))||(x.kind!=='bullet'&&x.kind!=='decimal')||!validInteger(x.group,MAX_GROUP)||!validInteger(x.ordinal,MAX_LIST_ORDINAL)||
   (x.depth!==undefined&&(!Number.isInteger(x.depth)||Number(x.depth)<0||Number(x.depth)>8))||(x.continuation!==undefined&&x.continuation!==true))throw Error('DOCX_BLOCKS_INVALID');
 return {kind:x.kind,group:x.group,ordinal:x.ordinal,...(x.depth!==undefined?{depth:x.depth as number}:{}),...(x.continuation?{continuation:true}:{})};
}
export function orderedListStart(value:unknown):number{
 return validInteger(value,MAX_LIST_ORDINAL)?value:1;
}
export function wordListInteger(raw:string|null,allowZero=false,max=MAX_GROUP):number|null{
 if(raw===null||!/^(0|[1-9]\d{0,9})$/.test(raw))return null;
 const n=Number(raw);return n>=(allowZero?0:1)&&n<=max?n:null;
}
type WordDefinition={format:string|null;pattern:string|null;start:string|null;overridden:boolean;linked:boolean};
export function simpleWordList(def:WordDefinition):{kind:ReviewedList['kind'];start:number;normalizedBullet:boolean}|null{
 if(def.overridden||def.linked)return null;
 if(def.format==='bullet'&&def.pattern&&def.pattern.length<=8)
   return {kind:'bullet',start:1,normalizedBullet:def.pattern!=='•'};
 if(def.format==='decimal'&&def.pattern==='%1.'){
   const start=wordListInteger(def.start,false,MAX_LIST_ORDINAL);
   if(start!==null)return {kind:'decimal',start,normalizedBullet:false};
 }
 return null;
}
/** Allocate display ordinals by source numId, not adjacency. A gap is
 * intentionally preserved as a new list group on import. */
export function nextReviewedList(group:number,def:{kind:ReviewedList['kind'];start:number},counts:Map<number,number>):ReviewedList|undefined{
 const ordinal=counts.get(group)??def.start;
 counts.set(group,ordinal+1);
 return validInteger(ordinal,MAX_LIST_ORDINAL)?{kind:def.kind,group,ordinal}:undefined;
}
