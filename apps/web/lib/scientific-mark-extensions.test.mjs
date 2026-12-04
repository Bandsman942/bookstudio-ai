import test from 'node:test';
import assert from 'node:assert/strict';
import {getSchema} from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import {EditorState,TextSelection} from '@tiptap/pm/state';
import {CellSelection,TableMap,mergeCells,splitCell} from '@tiptap/pm/tables';
import {editorialTableExtensions} from './editorial-table-extension.ts';
import {assertValidDocument,SCIENTIFIC_SYMBOLS} from '@bookstudio/domain';
import {scientificMarkExtensions,selectedFontSize,fontSizeTransaction,selectedFontFamily,fontFamilyTransaction} from './scientific-mark-extensions.ts';
const schema=getSchema([StarterKit,...editorialTableExtensions(()=>{}),...scientificMarkExtensions(()=>{})]);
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

test('font family transaction preserves text, size and independent reset',()=>{const doc=schema.nodeFromJSON({type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Alpha',marks:[{type:'editorialFontSize',attrs:{pt:22}}]},{type:'text',text:' Beta'}]}]});let state=EditorState.create({schema,doc,selection:TextSelection.create(doc,1,6)});state=state.apply(fontFamilyTransaction(state,'noto'));assert.equal(selectedFontFamily(state).family,'noto');assert.equal(selectedFontSize(state).size,22);state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,1,11)));assert.equal(selectedFontFamily(state).mixed,true);state=state.apply(fontFamilyTransaction(state,null));assert.equal(state.doc.textContent,'Alpha Beta');assert.equal(state.doc.firstChild.firstChild.marks[0].attrs.pt,22);assertValidDocument(state.doc.toJSON());});

test('table header and cell typography survives merge and split',()=>{const p=text=>({type:'paragraph',content:[{type:'text',text}]});const doc=schema.nodeFromJSON({type:'doc',content:[{type:'table',content:[{type:'tableRow',content:[{type:'tableHeader',content:[p('Alpha')]},{type:'tableHeader',content:[p('Beta')]}]},{type:'tableRow',content:[{type:'tableCell',content:[p('Gamma')]},{type:'tableCell',content:[p('Delta')]}]}]}]});let state=EditorState.create({schema,doc});for(const label of ['Alpha','Beta','Gamma']){let start=-1;state.doc.descendants((n,pos)=>{if(n.isText&&n.text===label)start=pos;});assert.ok(start>0);state=state.apply(state.tr.setSelection(TextSelection.create(state.doc,start,start+label.length)));assert.equal(selectedFontSize(state).allowed,true);state=state.apply(fontSizeTransaction(state,36));state=state.apply(fontFamilyTransaction(state,'noto'));}const markCount=()=>{let count=0;state.doc.descendants(n=>{if(n.isText&&n.marks.some(m=>m.type.name==='editorialFontSize')&&n.marks.some(m=>m.type.name==='editorialFontFamily'))count++;});return count;};assert.equal(markCount(),3);const map=TableMap.get(state.doc.firstChild);state=state.apply(state.tr.setSelection(CellSelection.create(state.doc,1+map.map[0],1+map.map[1])));assert.equal(selectedFontSize(state).allowed,false);const dispatch=tr=>{assertValidDocument(tr.doc.toJSON());state=state.apply(tr);};assert.equal(mergeCells(state,dispatch),true);assert.equal(markCount(),3);assert.equal(splitCell(state,dispatch),true);assert.equal(markCount(),3);assert.equal(state.doc.textContent,'AlphaBetaGammaDelta');});

test('font family and size apply to a multi-paragraph text selection only',()=>{
 const p=text=>({type:'paragraph',content:[{type:'text',text}]});
 const doc=schema.nodeFromJSON({type:'doc',content:[p('Alpha'),p('Beta'),p('Gamma')]});
 let state=EditorState.create({schema,doc,selection:TextSelection.create(doc,2,doc.firstChild.nodeSize+3)});
 assert.equal(selectedFontSize(state).allowed,true);
 state=state.apply(fontSizeTransaction(state,22));state=state.apply(fontFamilyTransaction(state,'noto'));
 assert.equal(state.doc.textContent,'AlphaBetaGamma');
 assert.equal(state.doc.firstChild.firstChild.text,'A');
 assert.equal(state.doc.firstChild.firstChild.marks.length,0);
 assert.equal(state.doc.firstChild.lastChild.marks.length,2);
 assert.equal(state.doc.child(1).firstChild.marks.length,2);
 assert.equal(state.doc.child(1).lastChild.marks.length,0);
 assert.equal(state.doc.child(2).firstChild.marks.length,0);
 assertValidDocument(state.doc.toJSON());
});
test('font command rejects multi-block selection crossing a structural block',()=>{
 const p={type:'paragraph',content:[{type:'text',text:'Alpha'}]};
 const doc=schema.nodeFromJSON({type:'doc',content:[p,{type:'blockquote',content:[p]},p]});
 const state=EditorState.create({schema,doc,selection:TextSelection.create(doc,2,doc.content.size-2)});
 assert.equal(selectedFontSize(state).allowed,false);assert.throws(()=>fontFamilyTransaction(state,'noto'));
});
