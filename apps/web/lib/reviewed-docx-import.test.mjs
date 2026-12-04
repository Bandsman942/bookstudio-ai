import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareReviewedDocxImport,ReviewedImportError} from './reviewed-docx-import.ts';
const id='123e4567-e89b-42d3-a456-426614174000';
const make=()=>({sourceName:id+'-roman.docx',operationId:id,title:'Chapitre premier',
 confirm:'IMPORT_REVIEWED_DOCX',acknowledged:true,truncated:false,
 blocks:[{kind:'heading',text:'Le début'},{kind:'paragraph',text:'Texte <script> conservé comme caractères.'}]});
function refuses(body,code){assert.throws(()=>prepareReviewedDocxImport(body),
 e=>e instanceof ReviewedImportError&&e.code===code);}
test('approved DOCX becomes safe, text-only Tiptap content',()=>{
 const p=prepareReviewedDocxImport(make());
 assert.equal(p.title,'Chapitre premier');
 assert.deepEqual(p.content.content[0],{type:'heading',attrs:{level:2},
   content:[{type:'text',text:'Le début'}]});
 assert.match(p.text,/<script>/);
 assert.doesNotMatch(JSON.stringify(p.content),/type":"link"/);
});
test('explicit review and untruncated preview are mandatory',()=>{
 refuses({...make(),acknowledged:false},'DOCX_REVIEW_REQUIRED');
 refuses({...make(),truncated:true},'DOCX_PREVIEW_TRUNCATED');
 refuses({...make(),confirm:'IMPORT_SILENTLY'},'DOCX_REVIEW_REQUIRED');
});
test('source and id must be valid private DOCX identifiers',()=>{
 refuses({...make(),sourceName:'../../hack.docx'},'DOCX_SOURCE_INVALID');
 refuses({...make(),sourceName:id+'-fake.png'},'DOCX_SOURCE_INVALID');
 refuses({...make(),operationId:'bad'},'DOCX_OPERATION_INVALID');
});
test('rejects invalid and oversized blocks',()=>{
 refuses({...make(),blocks:[]},'DOCX_BLOCKS_INVALID');
 refuses({...make(),blocks:Array.from({length:201},()=>({kind:'paragraph',text:'a'}))},'DOCX_BLOCKS_INVALID');
 refuses({...make(),blocks:[{kind:'paragraph',text:'a'.repeat(10001)}]},'DOCX_BLOCKS_INVALID');
 refuses({...make(),blocks:[{kind:'raw_html',text:'<iframe>'}]},'DOCX_BLOCKS_INVALID');
});

test('reviewed heading levels persist as H1/H2/H3 and malformed metadata is rejected',()=>{
 const blocks=[1,2,3].map(headingLevel=>({kind:'heading',text:'Titre '+headingLevel,headingLevel}));
 const prepared=prepareReviewedDocxImport({...make(),blocks});
 assert.deepEqual(prepared.content.content.map(x=>x.attrs.level),[1,2,3]);
 for(const headingLevel of [0,4,9,1.5,'1',null,{},true])refuses({...make(),blocks:[{kind:'heading',text:'Titre',headingLevel}]},'DOCX_BLOCKS_INVALID');
 refuses({...make(),blocks:[{kind:'paragraph',text:'Texte',headingLevel:1}]},'DOCX_BLOCKS_INVALID');
});

test('reviewed direct formatting preserves exact Unicode text and permitted marks',()=>{
 const text='A😀BC';
 const result=prepareReviewedDocxImport({...make(),blocks:[{kind:'heading',headingLevel:1,text,spans:[{from:1,to:3,marks:['italic','bold']},{from:3,to:4,marks:['underline','strike']}]}]});
 assert.equal(result.text,text);
 assert.deepEqual(result.content.content[0].content,[
  {type:'text',text:'A'},{type:'text',text:'😀',marks:[{type:'bold'},{type:'italic'}]},
  {type:'text',text:'B',marks:[{type:'underline'},{type:'strike'}]},{type:'text',text:'C'}]);
 for(const spans of [
  [{from:1,to:2,marks:['bold']}],
  [{from:0,to:1,marks:['link']}],
  [{from:0,to:1,marks:['bold','bold']}],
  [{from:0,to:3,marks:['bold']},{from:1,to:4,marks:['italic']}],
  [{from:0,to:99,marks:['bold']}],null,
  [{from:0,to:1,marks:['bold'],attrs:{href:'https://example.com'}}]
 ])refuses({...make(),blocks:[{kind:'paragraph',text,spans}]},'DOCX_BLOCKS_INVALID');
});

test('reviewed layout coexists with title and inline marks and refuses invalid metadata',()=>{
 const block={kind:'heading',headingLevel:2,text:'Alpha',spans:[{from:0,to:2,marks:['bold']}],layout:{textAlign:'justify',firstLineIndent:12,lineSpacing:1.5}};
 const result=prepareReviewedDocxImport({...make(),blocks:[block]});
 assert.deepEqual(result.content.content[0].attrs,{level:2,textAlign:'justify',firstLineIndent:12,lineSpacing:1.5});
 assert.deepEqual(result.content.content[0].content[0].marks,[{type:'bold'}]);
 for(const layout of [null,[],{textAlign:'start'},{firstLineIndent:13},{lineSpacing:'2'},{lineSpacing:null},{style:'color:red'}])refuses({...make(),blocks:[{...block,layout}]},'DOCX_BLOCKS_INVALID');
});

test('simple lists group adjacent items and preserve marks and non-one starts',()=>{
 const p=(text,group,ordinal,kind='decimal')=>({kind:'paragraph',text,list:{kind,group,ordinal}});
 const blocks=[{...p('Premier',1,5),spans:[{from:0,to:7,marks:['bold']}]},p('Second',1,6),p('Other group',2,1),{kind:'paragraph',text:'Gap'},p('Continue',1,7),p('Bullet',3,1,'bullet')];
 const result=prepareReviewedDocxImport({...make(),blocks});
 const roots=result.content.content;
 assert.deepEqual(roots.map(n=>n.type),['orderedList','orderedList','paragraph','orderedList','bulletList']);
 assert.equal(roots[0].attrs.start,5);assert.equal(roots[0].content.length,2);
 assert.deepEqual(roots[0].content[0].content[0].content[0].marks,[{type:'bold'}]);
 assert.equal(roots[3].attrs.start,7);
 for(const b of [{...p('Bad',1,0)},{...p('Bad',1,1),kind:'heading'},{...p('Bad',1,1),layout:{textAlign:'center'}},{...p('Bad',1,1),list:{kind:'decimal',group:1,ordinal:1,html:'<b>'}},{...p('Bad',1,1),list:null}])refuses({...make(),blocks:[b]},'DOCX_BLOCKS_INVALID');
});
