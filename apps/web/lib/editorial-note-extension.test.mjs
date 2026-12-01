import test from 'node:test';
import assert from 'node:assert/strict';
import {getSchema} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import {EditorState,TextSelection} from '@tiptap/pm/state';
import {CellSelection,TableMap,mergeCells,splitCell} from '@tiptap/pm/tables';
import {assertValidDocument} from '@bookstudio/domain';
import {editorialTableExtensions} from './editorial-table-extension.ts';
import {editorialNoteExtensions,listEditorNotes,canInsertEditorialNote,noteTransaction} from './editorial-note-extension.ts';
const schema=getSchema([StarterKit,...editorialTableExtensions(()=>{}),...editorialNoteExtensions(()=>{})]);
const body={type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Alpha Beta'}]}]};
test('inline note insertion, edit, removal and renumbering leave manuscript prose intact',()=>{
 const doc=schema.nodeFromJSON(body);
 let state=EditorState.create({schema,doc,selection:TextSelection.create(doc,6)});
 assert.ok(canInsertEditorialNote(state));
 state=state.apply(noteTransaction(state,null,{kind:'note',body:'First'}));
 assert.equal(state.doc.textContent,'Alpha Beta');
 let notes=listEditorNotes(state.doc);assert.equal(notes.length,1);
 state=state.apply(noteTransaction(state,notes[0].pos,{kind:'citation',body:'Edited'}));
 assert.equal(listEditorNotes(state.doc)[0].body,'Edited');
 state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,1)));
 state=state.apply(noteTransaction(state,null,{kind:'note',body:'Before'}));
 notes=listEditorNotes(state.doc);assert.deepEqual(notes.map(n=>[n.number,n.body]),[[1,'Before'],[2,'Edited']]);
 state=state.apply(noteTransaction(state,notes[0].pos,null));
 assert.deepEqual(listEditorNotes(state.doc).map(n=>[n.number,n.body]),[[1,'Edited']]);
 assert.equal(state.doc.textContent,'Alpha Beta');
});
test('insertion cannot overwrite selected prose or use a code block',()=>{
 const doc=schema.nodeFromJSON(body);
 const state=EditorState.create({schema,doc,selection:TextSelection.create(doc,1,5)});
 assert.equal(canInsertEditorialNote(state),false);
 assert.throws(()=>noteTransaction(state,null,{kind:'note',body:'No'}),/DOCUMENT_NOTE_INVALID/);
 assert.equal(state.doc.textContent,'Alpha Beta');
 const nested=schema.nodeFromJSON({type:'doc',content:[{type:'codeBlock',content:[{type:'text',text:'code'}]}]});
 const st=EditorState.create({schema,doc:nested,selection:TextSelection.create(nested,2)});
 assert.equal(canInsertEditorialNote(st),false);
});

test('notes can be inserted in headings, quotes, lists and table paragraphs',()=>{
 const p=(text)=>({type:'paragraph',content:[{type:'text',text}]});
 const doc=schema.nodeFromJSON({type:'doc',content:[
  {type:'heading',attrs:{level:2},content:[{type:'text',text:'Title'}]},
  {type:'blockquote',content:[p('Quote')]},
  {type:'bulletList',content:[{type:'listItem',content:[p('List')]}]},
  {type:'table',content:[{type:'tableRow',content:[{type:'tableHeader',content:[p('Header')]},{type:'tableCell',content:[p('Cell')]}]}]}
 ]});
 let state=EditorState.create({schema,doc});
 for(const label of ['Title','Quote','List','Header','Cell']){
  let pos=-1;state.doc.descendants((n,p)=>{if((n.type.name==='paragraph'||n.type.name==='heading')&&n.textContent===label)pos=p+1+n.content.size;});
  assert.ok(pos>0,label);
  state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,pos)));
  assert.equal(canInsertEditorialNote(state),true,label);
  state=state.apply(noteTransaction(state,null,{kind:'note',body:label}));
 }
 assert.deepEqual(listEditorNotes(state.doc).map(n=>n.body),['Title','Quote','List','Header','Cell']);
 assert.equal(state.doc.textContent,doc.textContent);
 assertValidDocument(state.doc.toJSON());
 let tablePos=-1,table;state.doc.descendants((n,pos)=>{if(n.type.name==='table'){tablePos=pos;table=n;return false;}});
 const map=TableMap.get(table);
 state=state.apply(state.tr.setSelection(CellSelection.create(state.doc,tablePos+1+map.map[0],tablePos+1+map.map[1])));
 assert.equal(canInsertEditorialNote(state),false);
 const dispatch=tr=>{assertValidDocument(tr.doc.toJSON());state=state.apply(tr);};
 assert.equal(mergeCells(state,dispatch),true);
 assert.deepEqual(listEditorNotes(state.doc).map(n=>n.body),['Title','Quote','List','Header','Cell']);
 assert.equal(splitCell(state,dispatch),true);
 assert.deepEqual(listEditorNotes(state.doc).map(n=>n.body),['Title','Quote','List','Header','Cell']);
});
