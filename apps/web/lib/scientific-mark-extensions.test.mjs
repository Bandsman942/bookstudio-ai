import test from 'node:test';
import assert from 'node:assert/strict';
import {getSchema} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import {EditorState,TextSelection} from '@tiptap/pm/state';
import {assertValidDocument,SCIENTIFIC_SYMBOLS} from '@bookstudio/domain';
import {scientificMarkExtensions} from './scientific-mark-extensions.ts';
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
