import test from 'node:test';
import assert from 'node:assert/strict';
import {assertValidDocument,numberEditorialNotes,plainText,MAX_EDITORIAL_NOTES} from '../src/index.ts';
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
test('reject malformed notes, nested locations, forged numbers and over-limit notes',()=>{
 for(const bad of [note(''),note('x'.repeat(2001)),note('bad\nline'),note('x','unknown'),{...note(),noteNumber:2},{...note(),marks:[{type:'bold'}]},{...note(),attrs:{kind:'note',body:'A',number:1}}])assert.throws(()=>assertValidDocument(doc(bad)),/DOCUMENT_NOTE_INVALID/);
 assert.throws(()=>assertValidDocument({type:'doc',content:[{type:'blockquote',content:[{type:'paragraph',content:[note()]}]}]}),/DOCUMENT_NOTE_INVALID/);
 assert.throws(()=>assertValidDocument(doc(...Array.from({length:MAX_EDITORIAL_NOTES+1},()=>note()))),/DOCUMENT_NOTE_LIMIT/);
});
