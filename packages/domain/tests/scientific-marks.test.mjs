import test from 'node:test';
import assert from 'node:assert/strict';
import {assertValidDocument,plainText,scientificStyle} from '../src/index.ts';
const doc=(marks,parent='paragraph')=>({type:'doc',content:[{type:parent,content:[{type:'text',text:'CO2 α',marks}]}]});
test('bounded scientific marks preserve text and coexist with legacy marks',()=>{
 const marks=[{type:'editorialColor',attrs:{color:'blue'}},{type:'editorialHighlight',attrs:{color:'yellow'}},{type:'subscript'},{type:'bold'}];
 assertValidDocument(doc(marks));assert.equal(plainText(doc(marks)),'CO2 α');
 assert.deepEqual(scientificStyle(marks),{color:'174C91',highlight:{hex:'FFF1A6',word:'yellow'},script:'subscript'});
});
test('malicious colors, duplicate marks and conflicting scripts are rejected',()=>{
 for(const marks of [[{type:'editorialColor',attrs:{color:'red;position:fixed'}}],[{type:'editorialColor',attrs:{color:'__proto__'}}],[{type:'editorialHighlight',attrs:{color:'yellow',extra:1}}],[{type:'subscript'},{type:'superscript'}],[{type:'subscript'},{type:'subscript'}],[{type:'superscript',attrs:{x:1}}]])assert.throws(()=>assertValidDocument(doc(marks)),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);
 assert.throws(()=>assertValidDocument(doc([{type:'superscript'}],'codeBlock')),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);
});
