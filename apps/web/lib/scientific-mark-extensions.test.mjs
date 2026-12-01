import test from 'node:test';
import assert from 'node:assert/strict';
import {getSchema} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import {EditorState,TextSelection} from '@tiptap/pm/state';
import {assertValidDocument,SCIENTIFIC_SYMBOLS} from '@bookstudio/domain';
import {scientificMarkExtensions,selectedFontSize,fontSizeTransaction} from './scientific-mark-extensions.ts';
const schema=getSchema([StarterKit,...scientificMarkExtensions(()=>{})]);
test('scientific marks in ProseMirror preserve content and exclude opposite scripts',()=>{
 const doc=schema.nodeFromJSON({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'CO2'}]}]});
 let state=EditorState.create({schema,doc,selection:TextSelection.create(doc,3,4)});
 state=state.apply(state.tr.addMark(3,4,schema.marks.subscript.create()).addMark(3,4,schema.marks.editorialColor.create({color:'blue'})));
 assert.equal(state.doc.textContent,'CO2');assertValidDocument(state.doc.toJSON());
 state=state.apply(state.tr.addMark(3,4,schema.marks.superscript.create()));
 const marks=state.doc.firstChild.lastChild.marks.map(m=>m.type.name);
 assert.ok(marks.includes('superscript'));assert.ok(!marks.includes('subscript'));assert.ok(marks.includes('editorialColor'));
 assertValidDocument(state.doc.toJSON());
});
test('symbol palette is immutable in intent and uses plain Unicode, no HTML',()=>{
 assert.equal(new Set(SCIENTIFIC_SYMBOLS).size,SCIENTIFIC_SYMBOLS.length);
 assert.ok(SCIENTIFIC_SYMBOLS.includes('α'));assert.ok(SCIENTIFIC_SYMBOLS.includes('≤'));
 const doc=schema.nodeFromJSON({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:SCIENTIFIC_SYMBOLS.join(' ')}]}]});
 assertValidDocument(doc.toJSON());assert.equal(doc.textContent,SCIENTIFIC_SYMBOLS.join(' '));
});

test('font size changes selected text in one transaction without replacing other marks',()=>{
 const doc=schema.nodeFromJSON({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Alpha',marks:[{type:'bold'}]},{type:'text',text:' beta'}]}]});
 let state=EditorState.create({schema,doc,selection:TextSelection.create(doc,1,6)});
 assert.deepEqual(selectedFontSize(state),{allowed:true,size:null,mixed:false});
 state=state.apply(fontSizeTransaction(state,22));
 assert.equal(state.doc.textContent,'Alpha beta');
 assert.ok(state.doc.firstChild.firstChild.marks.some(m=>m.type.name==='bold'));
 assert.equal(selectedFontSize(state).size,22);
 state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,1,11)));
 assert.equal(selectedFontSize(state).mixed,true);
 state=state.apply(fontSizeTransaction(state,null));
 assert.equal(selectedFontSize(state).size,null);assert.equal(state.doc.textContent,'Alpha beta');
 assertValidDocument(state.doc.toJSON());
 state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,1)));
 assert.equal(selectedFontSize(state).allowed,false);
 assert.throws(()=>fontSizeTransaction(state,20),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);
});
test('font size refuses nested or code selection without changing text',()=>{
 for(const content of [
  [{type:'blockquote',content:[{type:'paragraph',content:[{type:'text',text:'Alpha'}]}]}],
  [{type:'paragraph',content:[{type:'text',text:'Alpha',marks:[{type:'code'}]}]}]
 ]){
  const doc=schema.nodeFromJSON({type:'doc',content});
  const start=content[0].type==='blockquote'?2:1;
  const state=EditorState.create({schema,doc,selection:TextSelection.create(doc,start,start+3)});
  assert.equal(selectedFontSize(state).allowed,false);assert.throws(()=>fontSizeTransaction(state,22));
  assert.equal(state.doc.textContent,'Alpha');
 }
});
