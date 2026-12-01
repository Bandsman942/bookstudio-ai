import test from 'node:test';
import assert from 'node:assert/strict';
import {getSchema} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import {EditorState,TextSelection} from '@tiptap/pm/state';
import {assertValidDocument} from '@bookstudio/domain';
import {PageBreak,canInsertPageBreak,pageBreakTransaction} from './page-break-extension.ts';
const schema=getSchema([StarterKit,PageBreak]);
const docFor=type=>schema.nodeFromJSON({type:'doc',content:[{type,attrs:type==='heading'?{level:2}:undefined,content:[{type:'text',text:'AlphaBeta',marks:[{type:'bold'}]}]}]});
test('page break splits paragraph at caret retaining all text and marks',()=>{
 const doc=docFor('paragraph');const state=EditorState.create({schema,doc,selection:TextSelection.create(doc,6)});
 assert.ok(canInsertPageBreak(state));
 const next=state.apply(pageBreakTransaction(state));
 assert.deepEqual(next.doc.toJSON().content.map(n=>n.type),['paragraph','pageBreak','paragraph']);
 assert.equal(next.doc.textContent,'AlphaBeta');
 assert.equal(next.doc.lastChild.firstChild.marks[0].type.name,'bold');
 assert.equal(next.selection.$from.parent.textContent,'Beta');assertValidDocument(next.doc.toJSON());
});
test('page break after heading leaves heading intact, provides paragraph and rejects selection',()=>{
 const doc=docFor('heading');const state=EditorState.create({schema,doc,selection:TextSelection.create(doc,4)});
 const next=state.apply(pageBreakTransaction(state));
 assert.deepEqual(next.doc.toJSON().content.map(n=>n.type),['heading','pageBreak','paragraph']);
 assert.equal(next.doc.firstChild.textContent,'AlphaBeta');
 assert.equal(next.selection.$from.parent.type.name,'paragraph');
 const selected=state.apply(state.tr.setSelection(TextSelection.create(doc,1,3)));
 assert.equal(canInsertPageBreak(selected),false);assert.throws(()=>pageBreakTransaction(selected),/DOCUMENT_PAGE_BREAK_INVALID/);
});
