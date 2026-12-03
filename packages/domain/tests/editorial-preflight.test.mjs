import test from 'node:test';
import assert from 'node:assert/strict';
import {editorialPreflight} from '../src/index.ts';
const p=(text,role)=>({type:'paragraph',...(role?{attrs:{editorialStyle:role}}:{}),...(text?{content:[{type:'text',text}]}:{})});
const t=()=>({type:'table',content:[{type:'tableRow',content:[{type:'tableCell',content:[p('Cell secret')]}]}]});
const doc=(...content)=>({type:'doc',content});
test('preflight groups deterministic non-blocking warning counts without manuscript excerpts',()=>{
 const chapters=[{title:'Identical',content:doc(t(),t(),p('','tableCaption'),p('Orphan secret','tableCaption'),p(' ','equation'),p('α=2','equation'))},{title:'Identical',content:doc(p(''))},{title:'Healthy',content:doc(t(),p('Valid caption','tableCaption'))}];
 const before=JSON.stringify(chapters),report=editorialPreflight(chapters);
 assert.equal(report.scope,'editorial-structure');assert.equal(report.chapterCount,3);assert.equal(report.affectedChapters,2);assert.equal(report.warningCount,5);
 assert.deepEqual(report.totals,{EMPTY_CHAPTER:1,TABLE_WITHOUT_CAPTION:1,EMPTY_TABLE_CAPTION:1,ORPHAN_TABLE_CAPTION:1,EMPTY_EQUATION:1});
 assert.deepEqual(report.chapters.map(c=>[c.number,c.title,c.warnings.length]),[[1,'Identical',4],[2,'Identical',1]]);
 assert.ok(!JSON.stringify(report).includes('secret'));assert.equal(JSON.stringify(chapters),before);
 assert.deepEqual(editorialPreflight(chapters),report);
});
test('healthy snapshots are not claimed to be print-ready and malformed content fails closed',()=>{
 const report=editorialPreflight([{title:'Healthy',content:doc(p('Text'),p('x = 2','equation'))}]);
 assert.equal(report.warningCount,0);assert.deepEqual(report.chapters,[]);
 assert.throws(()=>editorialPreflight([{title:'Bad',content:doc(p('Text','invalid'))}]),/DOCUMENT_TYPOGRAPHY_INVALID/);
});
