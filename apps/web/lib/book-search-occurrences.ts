export type SearchNode={type?:string;text?:string;content?:SearchNode[]};
export type SavedChapter={chapterId:string;chapterTitle:string;revision:number;content:SearchNode};
export type SavedOccurrence={chapterId:string;chapterTitle:string;revision:number;ordinal:number;snippet:string;matchStart:number;matchLength:number};
export function literalSearchPattern(query:string,caseSensitive=false){
 if(query.length<1||query.length>120||/[\u0000-\u001f\u007f]/.test(query)||!query.trim())throw Error('SEARCH_QUERY_INVALID');
 return new RegExp(query.replace(/[.*+?^$()|[\]{}\\]/g,'\\$&'),caseSensitive?'gu':'giu');
}
/** Adjacent text runs in the same parent are joined across marks. Inline
 * non-text nodes and block boundaries always interrupt a searchable run. */
export function visitSearchRuns(node:SearchNode,visit:(text:string)=>void){
 if(node.type==='text'&&typeof node.text==='string'){visit(node.text);return;}
 if(!Array.isArray(node.content))return;
 let run='';
 const flush=()=>{if(run){visit(run);run='';}};
 for(const child of node.content){
   if(child.type==='text'&&typeof child.text==='string')run+=child.text;
   else{flush();visitSearchRuns(child,visit);}
 }
 flush();
}
export function savedOccurrencePage(chapters:readonly SavedChapter[],query:string,offset:number,pageSize=30){
 const pattern=literalSearchPattern(query);
 const hits:SavedOccurrence[]=[];
 let total=0;
 for(const chapter of chapters){
   let ordinal=0;
   visitSearchRuns(chapter.content,text=>{
     pattern.lastIndex=0;
     for(const match of text.matchAll(pattern)){
       if(total>=offset&&hits.length<pageSize){
         const start=Math.max(0,match.index-70),end=Math.min(text.length,match.index+match[0].length+70);
         hits.push({chapterId:chapter.chapterId,chapterTitle:chapter.chapterTitle,revision:chapter.revision,ordinal,
           snippet:(start>0?'…':'')+text.slice(start,end)+(end<text.length?'…':''),matchStart:match.index-start+(start>0?1:0),matchLength:match[0].length});
       }
       total++;ordinal++;
     }
   });
 }
 return {hits,total};
}
