import test from 'node:test';
import assert from 'node:assert/strict';
import {assertValidDocument,plainText,editorialParagraphStyle,tableCaptionNumbers,numberTableCaptions,tableInventory,effectiveParagraphLayout,equationNumbers,numberEquations} from '../src/index.ts';
test('editorial paragraph role is finite, root only, and does not alter prose',()=>{
 const p=style=>({type:'paragraph',attrs:{editorialStyle:style,textAlign:'center'},content:[{type:'text',text:'Alpha',marks:[{type:'bold'}]}]});
 for(const role of ['abstract','caption','tableCaption','equation',null]){const doc={type:'doc',content:[p(role)]};assertValidDocument(doc);assert.equal(plainText(doc),'Alpha');assert.equal(editorialParagraphStyle(doc.content[0].attrs),role);}
 for(const role of ['__proto__','caption;color:red',{},12,false])assert.throws(()=>assertValidDocument({type:'doc',content:[p(role)]}),/DOCUMENT_TYPOGRAPHY_INVALID/);
 for(const child of [{...p('caption'),type:'heading'},{type:'blockquote',content:[p('caption')]},{type:'table',content:[{type:'tableRow',content:[{type:'tableCell',content:[p('caption')]}]}]}])assert.throws(()=>assertValidDocument({type:'doc',content:[child]}),/DOCUMENT_TYPOGRAPHY_INVALID/);
});

test('numbered captions derive adjacency and count all tables without altering the revision',()=>{
 const p=(text,role)=>({type:'paragraph',...(role?{attrs:{editorialStyle:role}}:{}),content:[{type:'text',text}]});
 const t={type:'table',content:[{type:'tableRow',content:[{type:'tableCell',content:[p('Data')]}]}]};
 const doc={type:'doc',content:[p('Orphan','tableCaption'),t,t,p('Description','tableCaption'),p('Unattached','tableCaption'),t,p('Manual','caption')]};
 assertValidDocument(doc);const before=JSON.stringify(doc);
 assert.deepEqual([...tableCaptionNumbers(doc)],[[0,null],[3,2],[4,null]]);
 const projected=numberTableCaptions(doc);
 assert.equal(projected.content[3].content[0].text,'2 — ');
 assert.equal(projected.content[3].content[1].text,'Description');
 assert.equal(projected.content[0].content[0].text,'Orphan');
 assert.equal(projected.content[6].content[0].text,'Manual');
 assert.equal(JSON.stringify(doc),before);
 const moved={...doc,content:doc.content.slice(2)};
 assert.equal(tableCaptionNumbers(moved).get(1),1);
});

test('table inventory flags empty and orphan captions and shortens only the index description',()=>{
 const p=(text,role)=>({type:'paragraph',...(role?{attrs:{editorialStyle:role}}:{}),content:text?[{type:'text',text}]:[]});
 const t={type:'table',content:[{type:'tableRow',content:[{type:'tableCell',content:[p('Data')]}]}]};
 const long='é'.repeat(220),caption=p(long,'tableCaption');
 caption.content.push({type:'editorialNote',attrs:{kind:'note',body:'Private note'}});
 const doc={type:'doc',content:[p('Orphan','tableCaption'),t,t,p('','tableCaption'),t,caption,t,p('Manual','caption')]};
 assertValidDocument(doc);const before=JSON.stringify(doc),i=tableInventory(doc);
 assert.deepEqual(i,{tables:4,captioned:1,unlabeled:2,emptyCaptions:1,orphanCaptions:1,entries:[{number:3,description:'é'.repeat(159)+'…',shortened:true}]});
 assert.equal(JSON.stringify(doc),before);
 assert.deepEqual(tableInventory({type:'doc',content:[]}),{tables:0,captioned:0,unlabeled:0,emptyCaptions:0,orphanCaptions:0,entries:[]});
});

test('equations have derived chapter-local numbering and default alignment with explicit override',()=>{
 const p=(text,attrs)=>({type:'paragraph',attrs,content:text?[{type:'text',text,marks:[{type:'italic'}]}]:[]});
 const a={editorialStyle:'equation'},doc={type:'doc',content:[p('x + y = 2',a),p(' ',a),p('z ≤ 3',{...a,textAlign:'right'}),p('Body',{})]};
 assertValidDocument(doc);const before=JSON.stringify(doc);
 assert.deepEqual([...equationNumbers(doc)],[[0,1],[2,2]]);
 const projected=numberEquations(doc);assert.equal(projected.content[0].content[1].text,' (1)');
 assert.equal(projected.content[2].content[1].text,' (2)');assert.equal(projected.content[0].content[0].marks[0].type,'italic');
 assert.equal(projected.content[1].content.length,1);assert.equal(JSON.stringify(doc),before);
 assert.equal(effectiveParagraphLayout(a).textAlign,'center');assert.equal(effectiveParagraphLayout({...a,textAlign:'right'}).textAlign,'right');assert.equal(effectiveParagraphLayout({}).textAlign,null);
 assert.equal(equationNumbers({...doc,content:doc.content.slice(1)}).get(1),1);
 assert.throws(()=>assertValidDocument({type:'doc',content:[{type:'blockquote',content:[p('Nested',a)]}]}),/DOCUMENT_TYPOGRAPHY_INVALID/);
});
