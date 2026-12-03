export type SearchNode={type?:string;text?:string;content?:SearchNode[]};
export type SavedChapter={chapterId:string;chapterTitle:string;revision:number;content:SearchNode};
export type SavedOccurrence={chapterId:string;chapterTitle:string;revision:number;ordinal:number;snippet:string};
export function literalSearchPattern(query:string,caseSensitive=false){
 if(query.length<2||query.length>80||/[\u0000-\u001f\u007f]/.test(query)||!query.trim())throw Error('SEARCH_QUERY_INVALID');
 return new RegExp(query.replace(/[.*+?^$()|[\]{}\\]/g,'\\$&'),caseSensitive?'gu':'giu');
}
/** Same per-text-node, literal matching semantics as the Studio's existing
 * find engine. No offsets are inferred from the flattened revision text. */
export function savedOccurrencePage(chapters:readonly SavedChapter[],query:string,offset:number,pageSize=30){
 const pattern=literalSearchPattern(query);
 const hits:SavedOccurrence[]=[];
 let total=0;
 for(const chapter of chapters){
   let ordinal=0;
   const visit=(node:SearchNode)=>{
     if(node.type==='text'&&typeof node.text==='string'){
       pattern.lastIndex=0;
       for(const match of node.text.matchAll(pattern)){
         if(total>=offset&&hits.length<pageSize){
           const start=Math.max(0,match.index-70),end=Math.min(node.text.length,match.index+match[0].length+70);
           hits.push({chapterId:chapter.chapterId,chapterTitle:chapter.chapterTitle,revision:chapter.revision,ordinal,
             snippet:(start>0?'…':'')+node.text.slice(start,end)+(end<node.text.length?'…':'')});
         }
         total++;ordinal++;
       }
     }else if(Array.isArray(node.content))for(const child of node.content)visit(child);
   };
   visit(chapter.content);
 }
 return {hits,total};
}
