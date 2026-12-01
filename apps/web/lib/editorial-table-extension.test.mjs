import test from 'node:test';
import assert from 'node:assert/strict';
import {getSchema} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import {EditorState} from '@tiptap/pm/state';
import {CellSelection,TableMap,mergeCells,splitCell,addRowAfter} from '@tiptap/pm/tables';
import {assertValidDocument,planTableGrid} from '@bookstudio/domain';
import {editorialTableExtensions} from './editorial-table-extension.ts';
const schema=getSchema([StarterKit,...editorialTableExtensions(()=>{})]);
const cell=(text)=>({type:'tableCell',content:[{type:'paragraph',content:[{type:'text',text}]}]});
const original={type:'doc',content:[{type:'table',content:[
 {type:'tableRow',content:[cell('Alpha'),cell('Beta')]},
 {type:'tableRow',content:[cell('Gamma'),cell('Delta')]}
]}]};
test('table schema round trips and preserves node roles',()=>{
 const doc=schema.nodeFromJSON(original);
 assert.equal(schema.nodes.table.spec.tableRole,'table');
 assert.equal(schema.nodes.tableCell.spec.tableRole,'cell');
 assert.equal(schema.nodes.tableHeader.spec.tableRole,'header_cell');
 assertValidDocument(doc.toJSON());
 assert.deepEqual(planTableGrid(doc.toJSON().content[0]).anchors.map(a=>[a.row,a.column]),[[0,0],[0,1],[1,0],[1,1]]);
});
test('real ProseMirror merge, split and row insertion preserve cell text',()=>{
 let state=EditorState.create({schema,doc:schema.nodeFromJSON(original)});
 const map=TableMap.get(state.doc.firstChild);
 state=state.apply(state.tr.setSelection(CellSelection.create(state.doc,1+map.map[0],1+map.map[1])));
 const dispatch=tr=>{assertValidDocument(tr.doc.toJSON());state=state.apply(tr);};
 assert.equal(mergeCells(state,dispatch),true);
 assert.ok(state.doc.textContent.includes('Alpha')&&state.doc.textContent.includes('Beta'));
 assert.equal(planTableGrid(state.doc.toJSON().content[0]).anchors[0].colSpan,2);
 assert.equal(splitCell(state,dispatch),true);
 assert.equal(planTableGrid(state.doc.toJSON().content[0]).columns,2);
 assert.equal(addRowAfter(state,dispatch),true);
 assert.equal(planTableGrid(state.doc.toJSON().content[0]).rows,3);
 for(const text of ['Alpha','Beta','Gamma','Delta'])assert.ok(state.doc.textContent.includes(text));
});
