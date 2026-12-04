import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {zipSync,strToU8} from 'fflate';
import {previewDocx,reviewDocx} from './docx-preview.ts';
import {DocxWarningLog,withDocxLocation,docxInventory} from './docx-review-report.ts';
import {prepareReviewedDocxImport} from './reviewed-docx-import.ts';
globalThis.DOMParser=new JSDOM('').window.DOMParser;
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const run=(text,pr='')=>'<w:r><w:rPr>'+pr+'</w:rPr><w:t>'+text+'</w:t></w:r>';
const p=(text,pr='')=>'<w:p><w:pPr>'+pr+'</w:pPr>'+text+'</w:p>';
const source=(body,extra={})=>zipSync({'[Content_Types].xml':strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>'),'word/document.xml':strToU8('<w:document xmlns:w="'+W+'" xmlns:r="'+R+'"><w:body>'+body+'</w:body></w:document>'),...extra},{level:0});

test('diagnostics count emissions with bounded, distinct, copied locations and scoped restoration',()=>{
 const log=new DocxWarningLog();log.add('A_REVIEW');
 for(let i=1;i<=40;i++)withDocxLocation(log,{part:'document',block:i},()=>{log.add('B_REVIEW');log.add('B_REVIEW');});
 assert.throws(()=>withDocxLocation(log,{part:'styles'},()=>{throw Error('test');}));log.add('C_REVIEW');
 const [a,b,c]=log.snapshot();assert.equal(b.emissions,80);assert.equal(b.locations.length,16);assert.equal(b.locationSamplesLimited,true);
 assert.deepEqual(a.locations,[{part:'package'}]);assert.deepEqual(c.locations,a.locations);
 b.locations[0].block=999;assert.equal(log.snapshot()[1].locations[0].block,1);
 assert.throws(()=>log.add('secret text / private-url'));for(let i=0;i<61;i++)log.add('CODE_'+i);assert.throws(()=>log.add('OVER_LIMIT'));
});

test('table diagnostics keep physical source row/cell/paragraph indices and restore the body context',()=>{
 const bad=run('Private','<w:color w:val="ABCDEF"/>');
 const body=p(run('First'))+'<w:tbl><w:tr><w:tc>'+p(bad)+p(bad)+'</w:tc><w:tc>'+p(run('Other'))+'</w:tc></w:tr></w:tbl>'+p(bad);
 const result=previewDocx(source(body)),diag=result.diagnostics.find(d=>d.code==='COLOR_REVIEW');
 assert.equal(diag.emissions,3);assert.deepEqual(diag.locations,[{part:'document',block:2,row:1,cell:1,paragraph:1},{part:'document',block:2,row:1,cell:1,paragraph:2},{part:'document',block:3}]);
 assert.deepEqual(result.diagnostics.find(d=>d.code==='TABLE_APPEARANCE_REVIEW').locations,[{part:'document',block:2}]);
 assert.deepEqual(result.warnings,result.diagnostics.map(d=>d.code));
});

test('inventory counts extracted anchors, grid slots, ranges and note bodies without double-counting table text',()=>{
 const text={kind:'paragraph',text:'A😀B',list:{kind:'decimal',group:1,ordinal:1},spans:[{from:0,to:1,marks:['bold']}],links:[{from:0,to:1,href:'https://example.invalid'}],notes:[{at:4,body:'note'}]};
 assert.deepEqual(docxInventory([{kind:'heading',headingLevel:3,text:'Title'},text,{...text,list:{...text.list,continuation:true}},{kind:'table',text:'A😀B',rows:[[{colspan:2,rowspan:2,paragraphs:[text]}],[]]}]),{
 rootBlocks:4,paragraphBlocks:2,headingBlocks:1,headings:{h1:0,h2:0,h3:1},tables:1,rows:2,cells:1,cellParagraphBlocks:1,tableSlots:4,listItems:2,listContinuations:1,linkRanges:3,noteReferences:3,formatSpans:3,textCharacters:17,noteBodyCharacters:12});
});

test('source hash covers complete archive bytes while report omits manuscript, note, URL and filename content',async()=>{
 const extras={'word/_rels/document.xml.rels':strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="r1" Type="'+R+'/hyperlink" TargetMode="External" Target="https://private.invalid/secret"/></Relationships>'),'word/footnotes.xml':strToU8('<w:footnotes xmlns:w="'+W+'"><w:footnote w:id="1">'+p(run('Secret note'))+'</w:footnote></w:footnotes>'),'word/media/private-name.png':new Uint8Array([1,2,3])};
 const bytes=source(p('<w:hyperlink r:id="r1">'+run('Private manuscript')+'</w:hyperlink><w:r><w:footnoteReference w:id="1"/></w:r>'),extras);
 const previous=globalThis.fetch;globalThis.fetch=()=>{throw Error('External access forbidden');};
 try{
  const {report,preview}=await reviewDocx(bytes);assert.equal(report.source.sha256,createHash('sha256').update(bytes).digest('hex'));assert.equal(report.source.byteLength,bytes.length);
  assert.deepEqual(preview.blocks,previewDocx(bytes).blocks);assert.equal(report.inventory.linkRanges,1);assert.equal(report.inventory.noteReferences,1);
  const json=JSON.stringify(report);for(const secret of ['Private manuscript','Secret note','private.invalid','private-name'])assert.ok(!json.includes(secret));
  assert.equal(report.pages,null);assert.equal(report.chapters,null);assert.equal(report.verifiedFidelity,false);assert.equal(report.readyForPublication,false);assert.equal(report.securityValidation,'NOT_ASSESSED');
  const changed=source(p('<w:hyperlink r:id="r1">'+run('Private manuscript')+'</w:hyperlink><w:r><w:footnoteReference w:id="1"/></w:r>'),{...extras,'word/media/private-name.png':new Uint8Array([4,5,6])});
  assert.notEqual((await reviewDocx(changed)).report.source.sha256,report.source.sha256);
 }finally{globalThis.fetch=previous;}
});

test('unavailable browser crypto is explicit and does not disable the established import flow',async()=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'crypto');
 try{
  for(const value of [undefined,{subtle:{digest:async()=>{throw Error('disabled');}}}]){
   Object.defineProperty(globalThis,'crypto',{configurable:true,value});
   const result=await reviewDocx(source(p(run('Text'))));assert.equal(result.report.source.sha256,null);assert.equal(result.report.source.sha256Status,'UNAVAILABLE');assert.equal(result.preview.blocks[0].text,'Text');
  }
 }finally{if(original)Object.defineProperty(globalThis,'crypto',original);else delete globalThis.crypto;}
});

test('invalid archives never produce a plausible partial report',async()=>{
 await assert.rejects(reviewDocx(new Uint8Array([1,2,3])));
 await assert.rejects(reviewDocx(source('<w:tbl><w:tr><w:tc>'+p(run('Bad'))+'<w:tbl/></w:tc></w:tr></w:tbl>')),e=>e.code==='DOCX_TABLE_UNSUPPORTED');
});

test('long manuscript diagnostics remain bounded while every extracted character reaches reviewed import',async()=>{
 const bad=run('A😀','<w:color w:val="ABCDEF"/>'),bytes=source(Array.from({length:400},()=>p(bad)).join(''));
 const {preview,report}=await reviewDocx(bytes),d=report.diagnostics.find(d=>d.code==='COLOR_REVIEW');
 assert.equal(d.emissions,400);assert.equal(d.locations.length,16);assert.equal(d.locationSamplesLimited,true);assert.equal(report.inventory.textCharacters,1200);
 const id='123e4567-e89b-42d3-a456-426614174000';
 let characters=0;
 for(let i=0;i<preview.blocks.length;i+=100){
  const prepared=prepareReviewedDocxImport({title:'QA',sourceName:id+'-source.docx',operationId:id,confirm:'IMPORT_REVIEWED_DOCX',acknowledged:true,truncated:false,blocks:preview.blocks.slice(i,i+100)});
  assert.equal(prepared.content.content.length,100);characters+=prepared.text.replace(/\s/g,'').length;
 }
 assert.equal(characters,1200);
 assert.ok(JSON.stringify(report).length<5000);
});

test('package, styles and footnote warnings retain their real parser contexts',()=>{
 const extra={'word/styles.xml':strToU8('<w:styles xmlns:w="'+W+'"><w:style w:styleId="A"/><w:style w:styleId="A"/></w:styles>'),'word/footnotes.xml':strToU8('<w:footnotes xmlns:w="'+W+'"><w:footnote w:id="1">'+p(run('Note','<w:b/>'))+'</w:footnote></w:footnotes>'),'word/endnotes.xml':strToU8('not parsed')};
 const result=previewDocx(source(p(run('Text'),'<w:pStyle w:val="A"/>'),extra));
 assert.deepEqual(result.diagnostics.find(d=>d.code==='ENDNOTES_NOT_RENDERED').locations,[{part:'package'}]);
 // Style resolution is lazy: the warning belongs to the source paragraph using it.
 assert.deepEqual(result.diagnostics.find(d=>d.code==='STYLE_CHAIN_REVIEW').locations,[{part:'document',block:1}]);
 assert.deepEqual(result.diagnostics.find(d=>d.code==='NOTE_FORMAT_REVIEW').locations,[{part:'footnotes'}]);
});

test('report panel paginates diagnostics in FR/EN, exports exact JSON and revokes local URLs on replacement/unmount',async()=>{
 const React=await import('react'),{createRoot}=await import('react-dom/client'),ts=(await import('typescript')).default;
 const compiled=ts.transpileModule(readFileSync(new URL('../components/DocxReviewReportPanel.tsx',import.meta.url),'utf8'),{compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText.replace(/from ["'](react(?:\/jsx-runtime)?)["']/g,(_,id)=>'from '+JSON.stringify(import.meta.resolve(id)));
 const Panel=(await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'))).default;
 const dom=new JSDOM('<div id="root"></div>'),originals=new Map(['window','document','IS_REACT_ACT_ENVIRONMENT'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 for(const [key,value] of Object.entries({window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true}))Object.defineProperty(globalThis,key,{configurable:true,writable:true,value});
 const create=URL.createObjectURL,revoke=URL.revokeObjectURL,blobs=[],revoked=[];
 URL.createObjectURL=blob=>{blobs.push(blob);return 'blob:qa-'+blobs.length;};URL.revokeObjectURL=url=>revoked.push(url);
 const root=createRoot(document.getElementById('root')),{report}=await reviewDocx(source(p(run('Text'))));
 report.diagnostics=Array.from({length:10},(_,i)=>({code:'CODE_'+i,emissions:i+1,locations:[{part:'document',block:i+1}],locationSamplesLimited:i===0}));
 try{
  await React.act(async()=>root.render(React.createElement(Panel,{report,locale:'fr',warningLabel:c=>c})));
  assert.ok(document.body.textContent.includes('Rapport de revue DOCX'));assert.equal(document.querySelectorAll('details').length,8);
  assert.ok(document.body.textContent.includes('élément source 1'));assert.ok(document.body.textContent.includes('limité à 16'));
  const link=document.querySelector('a[download]');assert.equal(link.getAttribute('href'),'blob:qa-1');assert.equal(link.download,'bookstudio-docx-review.json');assert.deepEqual(JSON.parse(await blobs[0].text()),report);
  await React.act(async()=>[...document.querySelectorAll('button')].find(b=>b.textContent==='Diagnostics suivants').click());assert.equal(document.querySelectorAll('details').length,2);
  await React.act(async()=>root.render(React.createElement(Panel,{report:{...report,source:{...report.source,sha256:null,sha256Status:'UNAVAILABLE'}},locale:'en',warningLabel:c=>c})));
  assert.ok(document.body.textContent.includes('Unavailable in this browser'));assert.equal(document.querySelectorAll('details').length,8);assert.deepEqual(revoked,['blob:qa-1']);
  await React.act(async()=>root.unmount());assert.deepEqual(revoked,['blob:qa-1','blob:qa-2']);
 }finally{
  URL.createObjectURL=create;URL.revokeObjectURL=revoke;dom.window.close();
  for(const [key,descriptor] of originals){if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];}
 }
});
