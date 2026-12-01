import test from 'node:test';
import assert from 'node:assert/strict';
import {planTableGrid} from '../src/table-contract.ts';
const p={type:'paragraph',content:[{type:'text',text:'Éditorial'}]};
const cell=(attrs={},type='tableCell')=>({type,attrs,content:[p]});
const row=(...content)=>({type:'tableRow',content});
const table=(...content)=>({type:'table',content});
const rejects=(value,code='DOCUMENT_TABLE_INVALID')=>assert.throws(()=>planTableGrid(value),new RegExp(code));
test('rectangular table preserves anchors and header semantics without mutating input',()=>{
 const value=table(row(cell({},'tableHeader'),cell({},'tableHeader')),row(cell(),cell()));
 const prior=JSON.stringify(value),grid=planTableGrid(value);
 assert.equal(grid.rows,2);assert.equal(grid.columns,2);
 assert.deepEqual(grid.anchors.map(a=>[a.row,a.column,a.header]),[[0,0,true],[0,1,true],[1,0,false],[1,1,false]]);
 assert.equal(JSON.stringify(value),prior);
});
test('rowspan and colspan cover exact slots, including empty fully covered rows',()=>{
 const grid=planTableGrid(table(row(cell({rowspan:2,colspan:2,colwidth:[80,0]})),row()));
 assert.deepEqual(grid,{rows:2,columns:2,anchors:[{row:0,column:0,rowSpan:2,colSpan:2,header:false,colwidth:[80,0]}]});
 const mixed=planTableGrid(table(row(cell({rowspan:2}),cell()),row(cell())));
 assert.deepEqual(mixed.anchors.map(a=>[a.row,a.column]),[[0,0],[0,1],[1,1]]);
});
test('ragged rows, overlapping spans and overhanging cells are rejected',()=>{
 rejects(table(row(cell(),cell()),row(cell())));
 rejects(table(row(cell(),cell({rowspan:2}),cell()),row(cell({colspan:2}))));
 rejects(table(row(cell({rowspan:2}))));
 rejects(table(row()));
});
test('invalid node types, empty cells, unsupported cell bodies and malformed attributes fail closed',()=>{
 rejects({type:'paragraph',content:[]});rejects(table({type:'paragraph',content:[]}));
 rejects(table(row({type:'tableCell',content:[]})));
 rejects(table(row({type:'tableCell',content:[table(row(cell()))]})));
 for(const attrs of [{colspan:0},{rowspan:1.5},{colspan:'2'},{colwidth:[80,80]},{colwidth:[-1]},{colwidth:[3000]},{other:true}])rejects(table(row(cell(attrs))));
});
test('bounds protect row, column and occupied slot counts',()=>{
 rejects(table(...Array.from({length:101},()=>row(cell()))),'DOCUMENT_TABLE_TOO_LARGE');
 rejects(table(row(cell({colspan:21}))),'DOCUMENT_TABLE_TOO_LARGE');
 rejects(table(...Array.from({length:51},()=>row(cell({colspan:20})))),'DOCUMENT_TABLE_TOO_LARGE');
 assert.equal(planTableGrid(table(...Array.from({length:50},()=>row(cell({colspan:20}))))).columns,20);
});

import {assertValidDocument,tableColumnWidths} from '../src/index.ts';
test('document validation permits root tables, with explicit opt-out for legacy contexts',()=>{
 const doc={type:'doc',content:[table(row(cell(),cell()))]};
 assert.throws(()=>assertValidDocument(doc,false),/DOCUMENT_UNSUPPORTED_NODE/);
 assert.doesNotThrow(()=>assertValidDocument(doc));
 assert.throws(()=>assertValidDocument({type:'doc',content:[{type:'blockquote',content:doc.content}]},true),/DOCUMENT_TABLE_INVALID/);
 assert.throws(()=>assertValidDocument({type:'doc',content:[row(cell())]},true),/DOCUMENT_TABLE_INVALID/);
 const unsafe=table(row({type:'tableCell',content:[{type:'paragraph',content:[{type:'text',text:'x',marks:[{type:'link',attrs:{href:'javascript:alert(1)'}}]}]}]}));
 assert.throws(()=>assertValidDocument({type:'doc',content:[unsafe]},true),/DOCUMENT_UNSAFE_LINK/);
});
test('column width ratios are normalized without mutation',()=>{
 const grid=planTableGrid(table(row(cell({colspan:2,colwidth:[100,200]}))));
 assert.deepEqual(tableColumnWidths(grid,300),[100,200]);
 assert.deepEqual(grid.anchors[0].colwidth,[100,200]);
});
