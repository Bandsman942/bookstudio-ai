import test from 'node:test';
import assert from 'node:assert/strict';
import {getSchema} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import {EditorState,TextSelection} from '@tiptap/pm/state';
import {assertValidDocument} from '@bookstudio/domain';
import {paragraphLayoutExtension,selectedParagraphLayout,changeParagraphLayout,selectedEditorialStyle,changeEditorialStyle} from './paragraph-layout-extension.ts';
const schema=getSchema([StarterKit,paragraphLayoutExtension(()=>{})]);
const original={type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Alpha'}]},{type:'heading',attrs:{level:2},content:[{type:'text',text:'Beta'}]}]};
test('layout command changes only selected top-level block and preserves content',()=>{
 let state=EditorState.create({schema,doc:schema.nodeFromJSON(original)});
 state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,2)));
 const before=state.doc.textContent;
 assert.equal(selectedParagraphLayout(state).layout.textAlign,null);
 state=state.apply(changeParagraphLayout(state,{textAlign:'center',firstLineIndent:12,lineSpacing:2}));
 assert.equal(state.doc.textContent,before);
 assert.equal(state.doc.firstChild.attrs.textAlign,'center');
 assert.equal(state.doc.lastChild.attrs.textAlign,null);
 assertValidDocument(state.doc.toJSON());
 state=state.apply(changeParagraphLayout(state,{textAlign:null,firstLineIndent:null,lineSpacing:null}));
 assert.equal(state.doc.firstChild.attrs.textAlign,null);
});
test('nested or multi-block selections do not accept paragraph commands',()=>{
 let state=EditorState.create({schema,doc:schema.nodeFromJSON(original)});
 state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,2,9)));
 assert.equal(changeParagraphLayout(state,{textAlign:'right'}),null);
 const nested=schema.nodeFromJSON({type:'doc',content:[{type:'blockquote',content:[original.content[0]]}]});
 state=EditorState.create({schema,doc:nested,selection:TextSelection.create(nested,3)});
 assert.equal(changeParagraphLayout(state,{textAlign:'right'}),null);
});

test('named editorial style preserves text, marks, explicit layout and neighbouring blocks',()=>{
 let state=EditorState.create({schema,doc:schema.nodeFromJSON(original)});
 state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,2)));
 state=state.apply(changeParagraphLayout(state,{textAlign:'center'}));
 state=state.apply(state.tr.addMark(1,6,schema.marks.bold.create()));
 state=state.apply(changeEditorialStyle(state,'abstract'));
 assert.equal(selectedEditorialStyle(state).style,'abstract');assert.equal(state.doc.firstChild.attrs.textAlign,'center');
 assert.equal(state.doc.firstChild.firstChild.marks[0].type.name,'bold');
 state=state.apply(changeEditorialStyle(state,'caption'));assert.equal(state.doc.textContent,'AlphaBeta');
 assertValidDocument(state.doc.toJSON());
 state=state.apply(changeEditorialStyle(state,null));assert.equal(state.doc.firstChild.attrs.editorialStyle,null);
 assert.equal(state.doc.firstChild.attrs.textAlign,'center');
 state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,9)));assert.equal(changeEditorialStyle(state,'caption'),null);
});
