import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareReviewedDocxBatch,deriveBatchOperationId} from './reviewed-docx-batch.ts';
import {ReviewedImportError} from './reviewed-docx-import.ts';
const id='123e4567-e89b-42d3-a456-426614174000';
const src=id+'-roman.docx';
const make=()=>({batchId:id,sourceName:src,confirm:'IMPORT_REVIEWED_DOCX_BATCH',
 acknowledged:true,truncated:false,chapters:[
  {title:'Chapitre 1',blocks:[{kind:'heading',text:'Chapitre 1'},{kind:'paragraph',text:'Texte A'}]},
  {title:'Chapitre 2',blocks:[{kind:'heading',text:'Chapitre 2'},{kind:'paragraph',text:'Texte B'}]}
 ]});
function refuses(input,code){assert.throws(()=>prepareReviewedDocxBatch(input),
 e=>e instanceof ReviewedImportError&&e.code===code);}
test('batch derives two unique stable UUIDs and preserves ordered text',()=>{
 const b=prepareReviewedDocxBatch(make());
 assert.equal(b.chapters.length,2);
 assert.notEqual(b.chapters[0].operationId,b.chapters[1].operationId);
 assert.deepEqual(b.chapters.map(x=>x.operationId),[deriveBatchOperationId(id,0),deriveBatchOperationId(id,1)]);
 assert.match(b.chapters[0].text,/Texte A/);
});
test('batch demands complete explicit review, 2-10 chapters and valid IDs',()=>{
 refuses({...make(),acknowledged:false},'DOCX_REVIEW_REQUIRED');
 refuses({...make(),truncated:true},'DOCX_PREVIEW_TRUNCATED');
 refuses({...make(),chapters:[make().chapters[0]]},'DOCX_BATCH_COUNT_INVALID');
 refuses({...make(),chapters:Array.from({length:11},()=>make().chapters[0])},'DOCX_BATCH_COUNT_INVALID');
 refuses({...make(),batchId:'../../steal'},'DOCX_BATCH_INVALID');
 refuses({...make(),sourceName:'fake.docx'},'DOCX_SOURCE_INVALID');
});
test('malformed and oversized chapters cannot be committed',()=>{
 const input=make();input.chapters[1].blocks[0].kind='iframe';
 refuses(input,'DOCX_BLOCKS_INVALID');
 const huge=make();huge.chapters[0].blocks=Array.from({length:200},()=>({kind:'paragraph',text:'X'}));
 refuses(huge,'DOCX_BATCH_TOO_LARGE');
});

test('batch retains each explicitly reviewed heading level',()=>{
 const input=make();input.chapters[0].blocks[0].headingLevel=1;input.chapters[1].blocks[0].headingLevel=3;
 const prepared=prepareReviewedDocxBatch(input);
 assert.deepEqual(prepared.chapters.map(x=>x.content.content[0].attrs.level),[1,3]);
 input.chapters[1].blocks[0].headingLevel=4;refuses(input,'DOCX_BLOCKS_INVALID');
});

test('batch validates combined formatting limits and retains marks',()=>{
 const input=make();input.chapters[0].blocks[0].spans=[{from:0,to:2,marks:['bold']}];
 assert.deepEqual(prepareReviewedDocxBatch(input).chapters[0].content.content[0].content[0].marks,[{type:'bold'}]);
 const block={kind:'paragraph',text:'ab'.repeat(128),spans:Array.from({length:128},(_,i)=>({from:i*2,to:i*2+1,marks:['italic']}))};
 input.chapters[0].blocks=Array.from({length:8},()=>block);input.chapters[1].blocks=Array.from({length:8},()=>block);
 refuses(input,'DOCX_BATCH_TOO_LARGE');
});

test('reviewed batch preserves independent direct paragraph layouts',()=>{
 const input=make();
 input.chapters[0].blocks[0].layout={textAlign:'center'};
 input.chapters[1].blocks[0].layout={lineSpacing:2};
 const result=prepareReviewedDocxBatch(input);
 assert.equal(result.chapters[0].content.content[0].attrs.textAlign,'center');
 assert.equal(result.chapters[1].content.content[0].attrs.lineSpacing,2);
 input.chapters[1].blocks[0].layout={lineSpacing:1.25};refuses(input,'DOCX_BLOCKS_INVALID');
});

test('batch retains continuation starts and counts raw list items toward limits',()=>{
 const block=i=>({kind:'paragraph',text:'Item '+i,list:{kind:'decimal',group:1,ordinal:i+1}});
 const input=make();input.chapters[0].blocks=[block(0),block(1)];input.chapters[1].blocks=[block(2)];
 const result=prepareReviewedDocxBatch(input);
 assert.equal(result.chapters[1].content.content[0].attrs.start,3);
 input.chapters[0].blocks=Array.from({length:200},(_,i)=>block(i));input.chapters[1].blocks=[block(200)];
 refuses(input,'DOCX_BATCH_TOO_LARGE');
});
