import test from 'node:test';
import assert from 'node:assert/strict';
import {assertValidDocument,numberEditorialNotes,plainText,editorialNoteLocation,MAX_EDITORIAL_NOTES} from '../src/index.ts';
const note=(body='Source A',kind='citation')=>({type:'editorialNote',attrs:{kind,body}});
const doc=(...content)=>({type:'doc',content:[{type:'paragraph',content}]});
test('notes preserve source order and are numbered in a pure export projection',()=>{
 const value=doc({type:'text',text:'A'},note(),{type:'text',text:'B'},note('Commentaire','note'));
 const original=JSON.stringify(value);assertValidDocument(value);assert.equal(plainText(value),'AB');
 const p=numberEditorialNotes(value,4);
 assert.deepEqual(p.notes,[{kind:'citation',body:'Source A',number:4},{kind:'note',body:'Commentaire',number:5}]);
 assert.equal(p.document.content[0].content[1].noteNumber,4);assert.equal(p.next,6);
 assert.equal(JSON.stringify(value),original);
});
test('reject malformed notes, unsupported locations, forged numbers and over-limit notes',()=>{
 for(const bad of [note(''),note('x'.repeat(2001)),note('bad\nline'),note('x','unknown'),{...note(),noteNumber:2},{...note(),marks:[{type:'bold'}]},{...note(),attrs:{kind:'note',body:'A',number:1}}])assert.throws(()=>assertValidDocument(doc(bad)),/DOCUMENT_NOTE_INVALID/);
 assert.throws(()=>assertValidDocument({type:'doc',content:[{type:'codeBlock',content:[note()]}]}),/DOCUMENT_NOTE_INVALID/);
 assert.throws(()=>assertValidDocument(doc(...Array.from({length:MAX_EDITORIAL_NOTES+1},()=>note()))),/DOCUMENT_NOTE_LIMIT/);
});

test('structured notes are accepted only in exportable inline containers',()=>{
 const p=(name)=>({type:'paragraph',content:[{type:'text',text:name},note(name)]});
 const value={type:'doc',content:[
  {type:'heading',attrs:{level:2},content:[{type:'text',text:'Titre'},note('Titre')]},
  {type:'blockquote',content:[p('Citation')]},
  {type:'bulletList',content:[{type:'listItem',content:[p('Liste'),{type:'orderedList',content:[{type:'listItem',content:[p('Sous-liste')]}]}]}]},
  {type:'table',content:[{type:'tableRow',content:[{type:'tableHeader',content:[p('Entête')]},{type:'tableCell',content:[p('Cellule')]}]}]}
 ]};
 const before=JSON.stringify(value);assertValidDocument(value);
 assert.deepEqual(numberEditorialNotes(value).notes.map(n=>[n.number,n.body]),[[1,'Titre'],[2,'Citation'],[3,'Liste'],[4,'Sous-liste'],[5,'Entête'],[6,'Cellule']]);
 assert.equal(JSON.stringify(value),before);
 assert.throws(()=>assertValidDocument(value,false),/DOCUMENT_UNSUPPORTED_NODE/);
 for(const path of [['doc'],['doc','codeBlock'],['doc','codeBlock','paragraph'],['doc','listItem','paragraph'],['doc','bulletList','paragraph'],['doc','blockquote','heading'],['doc','table','tableCell','paragraph']])assert.equal(editorialNoteLocation(path),false,path.join('/'));
 assert.throws(()=>assertValidDocument({type:'doc',content:[{type:'listItem',content:[p('Orphan')]}]}),/DOCUMENT_NOTE_INVALID/);
 assert.throws(()=>assertValidDocument({type:'doc',content:[{type:'blockquote',content:[{type:'heading',content:[note()]}]}]}),/DOCUMENT_NOTE_INVALID/);
 assert.throws(()=>assertValidDocument({type:'doc',content:[{type:'codeBlock',content:[p('Invalid')]}]}),/DOCUMENT_NOTE_INVALID/);
});
