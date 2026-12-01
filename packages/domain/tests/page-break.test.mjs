import test from 'node:test';
import assert from 'node:assert/strict';
import {assertValidDocument,plainText} from '../src/index.ts';
const p=text=>({type:'paragraph',content:[{type:'text',text}]});
test('page break is a bounded root atom and does not enter prose',()=>{
 const value={type:'doc',content:[p('Alpha'),{type:'pageBreak'},p('Beta')]};
 assertValidDocument(value);assert.equal(plainText(value),'Alpha\nBeta');
 for(const invalid of [{type:'pageBreak',attrs:{}},{type:'pageBreak',content:[]},{type:'pageBreak',text:'x'},{type:'blockquote',content:[{type:'pageBreak'}]}])assert.throws(()=>assertValidDocument({type:'doc',content:[invalid]}),/DOCUMENT_PAGE_BREAK_INVALID/);
 assert.throws(()=>assertValidDocument({type:'doc',content:Array.from({length:201},()=>({type:'pageBreak'}))}),/DOCUMENT_PAGE_BREAK_INVALID/);
});
