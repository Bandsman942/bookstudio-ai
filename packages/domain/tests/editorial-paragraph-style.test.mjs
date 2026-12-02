import test from 'node:test';
import assert from 'node:assert/strict';
import {assertValidDocument,plainText,editorialParagraphStyle} from '../src/index.ts';
test('editorial paragraph role is finite, root only, and does not alter prose',()=>{
 const p=style=>({type:'paragraph',attrs:{editorialStyle:style,textAlign:'center'},content:[{type:'text',text:'Alpha',marks:[{type:'bold'}]}]});
 for(const role of ['abstract','caption',null]){const doc={type:'doc',content:[p(role)]};assertValidDocument(doc);assert.equal(plainText(doc),'Alpha');assert.equal(editorialParagraphStyle(doc.content[0].attrs),role);}
 for(const role of ['__proto__','caption;color:red',{},12,false])assert.throws(()=>assertValidDocument({type:'doc',content:[p(role)]}),/DOCUMENT_TYPOGRAPHY_INVALID/);
 for(const child of [{...p('caption'),type:'heading'},{type:'blockquote',content:[p('caption')]},{type:'table',content:[{type:'tableRow',content:[{type:'tableCell',content:[p('caption')]}]}]}])assert.throws(()=>assertValidDocument({type:'doc',content:[child]}),/DOCUMENT_TYPOGRAPHY_INVALID/);
});
