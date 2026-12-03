import test from 'node:test';
import assert from 'node:assert/strict';
import {savedOccurrencePage,literalSearchPattern} from './book-search-occurrences.ts';
const node=(...texts)=>({type:'doc',content:texts.map(text=>({type:'paragraph',content:[{type:'text',text}]}))});
const chapter=(id,...texts)=>({chapterId:id,chapterTitle:id,revision:3,content:node(...texts)});
test('counts every literal occurrence across saved chapters, preserves ordinal and pagination',()=>{
 const chapters=[chapter('a','IA et ia','IA'),chapter('b','Une IA')];
 const first=savedOccurrencePage(chapters,'IA',0,2),second=savedOccurrencePage(chapters,'IA',2,2);
 assert.equal(first.total,4);assert.equal(second.total,4);
 assert.deepEqual([...first.hits,...second.hits].map(h=>[h.chapterId,h.ordinal]),[['a',0],['a',1],['a',2],['b',0]]);
 assert.equal(second.hits[1].revision,3);
 assert.deepEqual(savedOccurrencePage(chapters,'zéro',0),{hits:[],total:0});
});
test('punctuation is literal, case insensitive, and excerpts preserve manuscript text',()=>{
 for(const term of ['C++','(IA)','a.b','[x]','a\\b','$&','été']){
  const page=savedOccurrencePage([chapter('a',term+' '+term.toUpperCase())],term,0);
  assert.equal(page.total,2,term);
 }
 assert.throws(()=>literalSearchPattern('a\nb'));
 assert.equal(savedOccurrencePage([chapter('a','<img src=x> IA')],'IA',0).hits[0].snippet,'<img src=x> IA');
});
test('crosses adjacent formatting runs but not separate blocks',()=>{
 const c={chapterId:'a',chapterTitle:'a',revision:0,content:{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'intel'},{type:'text',text:'ligence',marks:[{type:'bold'}]}]}]}};
 assert.equal(savedOccurrencePage([c],'intelligence',0).total,1);
 assert.equal(savedOccurrencePage([chapter('a','intel','ligence')],'intelligence',0).total,0);
 const match=savedOccurrencePage([chapter('a','IA et IA')],'IA',1).hits[0];
 assert.equal(match.snippet.slice(match.matchStart,match.matchStart+match.matchLength),'IA');
 assert.equal(match.matchStart,6);
});
