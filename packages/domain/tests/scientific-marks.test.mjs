import test from 'node:test';
import assert from 'node:assert/strict';
import {assertValidDocument,plainText,scientificStyle} from '../src/index.ts';
const doc=(marks,parent='paragraph')=>({type:'doc',content:[{type:parent,content:[{type:'text',text:'CO2 α',marks}]}]});
test('bounded scientific marks preserve text and coexist with legacy marks',()=>{
 const marks=[{type:'editorialColor',attrs:{color:'blue'}},{type:'editorialHighlight',attrs:{color:'yellow'}},{type:'subscript'},{type:'bold'}];
 assertValidDocument(doc(marks));assert.equal(plainText(doc(marks)),'CO2 α');
 assert.deepEqual(scientificStyle(marks),{color:'174C91',highlight:{hex:'FFF1A6',word:'yellow'},script:'subscript',fontSize:null,fontFamily:null});
});
test('malicious colors, duplicate marks and conflicting scripts are rejected',()=>{
 for(const marks of [[{type:'editorialColor',attrs:{color:'red;position:fixed'}}],[{type:'editorialColor',attrs:{color:'__proto__'}}],[{type:'editorialHighlight',attrs:{color:'yellow',extra:1}}],[{type:'subscript'},{type:'superscript'}],[{type:'subscript'},{type:'subscript'}],[{type:'superscript',attrs:{x:1}}]])assert.throws(()=>assertValidDocument(doc(marks)),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);
 assert.throws(()=>assertValidDocument(doc([{type:'superscript'}],'codeBlock')),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);
});

test('font size accepts a finite numeric palette in supported text',()=>{
 const mark=pt=>({type:'editorialFontSize',attrs:{pt}});
 for(const pt of [8,9,10,11,12,14,16,18,20,22,24,26,28,32,36]){
  assertValidDocument(doc([mark(pt)]));assert.equal(scientificStyle([mark(pt)]).fontSize,pt);
  assert.equal(plainText(doc([mark(pt)])),'CO2 α');
 }
 assertValidDocument(doc([mark(22),{type:'bold'},{type:'subscript'}],'heading'));
 for(const pt of [0,7,13,37,1000,'22','22pt',null,{},NaN,Infinity])
  assert.throws(()=>assertValidDocument(doc([mark(pt)])),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);
 for(const marks of [[mark(12),mark(14)],[mark(12),{type:'code'}],[{type:'editorialFontSize',attrs:{pt:12,style:'anything'}}]])
  assert.throws(()=>assertValidDocument(doc(marks)),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);
 assert.throws(()=>assertValidDocument({type:'doc',content:[{type:'blockquote',content:[doc([mark(20)]).content[0]]}]}),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);
 assertValidDocument({type:'doc',content:[{type:'table',content:[{type:'tableRow',content:[{type:'tableCell',content:[doc([mark(20)]).content[0]]}]}]}]});
});

test('font families are finite and coexist with size, color and script',()=>{const mark=family=>({type:'editorialFontFamily',attrs:{family}});for(const family of ['plex','noto']){const v=doc([mark(family),{type:'editorialFontSize',attrs:{pt:22}},{type:'bold'}]);assertValidDocument(v);assert.equal(plainText(v),'CO2 α');assert.equal(scientificStyle(v.content[0].content[0].marks).fontFamily,family);}for(const family of ['Arial','__proto__','noto;position:fixed',null,12])assert.throws(()=>assertValidDocument(doc([mark(family)])),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);assert.throws(()=>assertValidDocument(doc([mark('noto'),mark('plex')])),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);assert.throws(()=>assertValidDocument(doc([mark('noto'),{type:'code'}])),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);assert.throws(()=>assertValidDocument({type:'doc',content:[{type:'blockquote',content:doc([mark('noto')]).content}]}),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);});

test('font location accepts only root and root-table paragraphs',async()=>{const {editorialFontLocation}=await import('../src/index.ts');for(const path of [['doc','paragraph'],['doc','heading'],['doc','table','tableRow','tableCell','paragraph'],['doc','table','tableRow','tableHeader','paragraph']])assert.equal(editorialFontLocation(path),true);for(const path of [['doc','blockquote','paragraph'],['doc','bulletList','listItem','paragraph'],['doc','table','paragraph'],['doc','table','tableRow','tableCell','heading'],['doc','blockquote','table','tableRow','tableCell','paragraph'],['doc','codeBlock'],['doc','text']])assert.equal(editorialFontLocation(path),false);const marks=[{type:'editorialFontSize',attrs:{pt:36}},{type:'editorialFontFamily',attrs:{family:'noto'}}];const table={type:'doc',content:[{type:'table',content:[{type:'tableRow',content:[{type:'tableHeader',content:doc(marks).content}]}]}]};assertValidDocument(table);const malformed=structuredClone(table);malformed.content[0].content[0].content[0].content[0].content[0].marks[0].attrs.pt=999;assert.throws(()=>assertValidDocument(malformed),/DOCUMENT_SCIENTIFIC_MARK_INVALID/);});
