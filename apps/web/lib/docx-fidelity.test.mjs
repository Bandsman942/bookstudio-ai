import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {zipSync,strToU8,unzipSync,strFromU8} from 'fflate';
import {previewDocx} from './docx-preview.ts';
import {prepareReviewedDocxImport} from './reviewed-docx-import.ts';
import {prepareReviewedDocxBatch} from './reviewed-docx-batch.ts';
import {planCompleteDocxImport} from './docx-full-plan.ts';
import {renderDocx,renderMarkdown} from './docx-export.ts';
import {renderReadingPdf} from './pdf-export.ts';
import {assertValidDocument,plainText,planTableGrid} from '@bookstudio/domain';
import PDFDocument from 'pdfkit';
const window=new JSDOM('').window;
globalThis.DOMParser=window.DOMParser;
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const R='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const run=(s,pr='')=>'<w:r>'+(pr?'<w:rPr>'+pr+'</w:rPr>':'')+'<w:t xml:space="preserve">'+esc(s)+'</w:t></w:r>';
const p=(s,pr='',runs)=>'<w:p>'+(pr?'<w:pPr>'+pr+'</w:pPr>':'')+(runs??run(s))+'</w:p>';
const num=(id,level=0)=>'<w:numPr><w:ilvl w:val="'+level+'"/><w:numId w:val="'+id+'"/></w:numPr>';
const lvl=(d,kind='decimal',start=1,extra='')=>'<w:lvl w:ilvl="'+d+'"><w:start w:val="'+start+'"/><w:numFmt w:val="'+kind+'"/><w:lvlText w:val="'+(kind==='bullet'?'•':'%'+(d+1)+'.')+'"/>'+extra+'</w:lvl>';
const numbering=(levels,nums='<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>')=>'<w:numbering xmlns:w="'+W+'"><w:abstractNum w:abstractNumId="0">'+levels+'</w:abstractNum>'+nums+'</w:numbering>';
const styles=s=>'<w:styles xmlns:w="'+W+'">'+s+'</w:styles>';
const make=(body,extra={})=>zipSync(Object.fromEntries(Object.entries({
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>',
 'word/document.xml':'<w:document xmlns:w="'+W+'" xmlns:r="'+R+'"><w:body>'+body+'</w:body></w:document>',...extra
}).map(([k,v])=>[k,strToU8(v)])),{level:0});
const id='123e4567-e89b-42d3-a456-426614174000';
const prepare=blocks=>prepareReviewedDocxImport({sourceName:id+'-corpus.docx',operationId:id,title:'Corpus QA',confirm:'IMPORT_REVIEWED_DOCX',acknowledged:true,truncated:false,blocks});
const tableCell=(text,props='')=>'<w:tc><w:tcPr>'+props+'</w:tcPr>'+p(text)+'</w:tc>';

test('nested mixed lists, starts, overrides, per-level restarts and gaps become editable lists',()=>{
 const defs=numbering(lvl(0,'decimal',5)+lvl(1,'bullet')+lvl(2,'decimal',3),
  '<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="0"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="9"/></w:lvlOverride></w:num>');
 const report=previewDocx(make(p('Parent',num(1))+p('Child',num(1,1))+p('Deep',num(1,2))+p('Parent two',num(1))+p('Restart deep',num(1,1))+p('Again three',num(1,2))+p('Gap')+p('Continue',num(1))+p('New',num(2)),{'word/numbering.xml':defs}));
 assert.deepEqual(report.blocks.filter(b=>b.list).map(b=>b.list.ordinal),[5,1,3,6,1,3,7,9]);
 const doc=prepare(report.blocks).content;assertValidDocument(doc);
 assert.equal(doc.content[0].attrs.start,5);assert.equal(doc.content[0].content.length,2);
 assert.equal(doc.content[0].content[0].content[1].type,'bulletList');
 assert.equal(doc.content[0].content[0].content[1].content[0].content[1].attrs.start,3);
 assert.equal(doc.content[2].attrs.start,7);assert.equal(doc.content[3].attrs.start,9);
});
test('lvlRestart=0 continues nested ordinals and a missing parent is reported',()=>{
 const report=previewDocx(make(p('First',num(1))+p('Child one',num(1,1))+p('Second',num(1))+p('Child two',num(1,1)),{'word/numbering.xml':numbering(lvl(0)+lvl(1,'decimal',1,'<w:lvlRestart w:val="0"/>'))}));
 assert.deepEqual(report.blocks.map(b=>b.list.ordinal),[1,1,2,2]);
 const orphan=previewDocx(make(p('Orphan',num(1,2)),{'word/numbering.xml':numbering(lvl(2))}));
 assert.ok(orphan.warnings.includes('LIST_STRUCTURE_REVIEW'));assert.equal(orphan.blocks[0].list,undefined);
});
test('custom paragraph/character styles inherit supported properties, direct off wins',()=>{
 const custom=styles('<w:style w:type="paragraph" w:styleId="Base"><w:pPr><w:jc w:val="both"/><w:spacing w:line="360"/></w:pPr><w:rPr><w:b/><w:i/></w:rPr></w:style>'+ 
  '<w:style w:type="paragraph" w:styleId="Custom"><w:basedOn w:val="Base"/><w:pPr><w:jc w:val="center"/></w:pPr></w:style>'+ 
  '<w:style w:type="character" w:styleId="Emphasis"><w:rPr><w:u w:val="single"/></w:rPr></w:style>'+ 
  '<w:style w:type="paragraph" w:styleId="MyChapter"><w:basedOn w:val="Heading1"/></w:style>');
 const report=previewDocx(make(p('', '<w:pStyle w:val="Custom"/><w:jc w:val="right"/>',run('Bonjour 😀','<w:rStyle w:val="Emphasis"/><w:b w:val="0"/>'))+p('Mon chapitre','<w:pStyle w:val="MyChapter"/>'),{'word/styles.xml':custom}));
 assert.deepEqual(report.blocks[0].layout,{textAlign:'right',lineSpacing:1.5});
 assert.deepEqual(report.blocks[0].spans,[{from:0,to:10,marks:['italic','underline']}]);
 assert.equal(report.blocks[1].headingLevel,1);assert.equal(prepare(report.blocks).content.content[1].attrs.level,1);
 const partial=previewDocx(make(p('Parent','<w:pStyle w:val="ListBase"/>')+p('Child','<w:pStyle w:val="ListBase"/><w:numPr><w:ilvl w:val="1"/></w:numPr>'),{
  'word/styles.xml':styles('<w:style w:styleId="ListBase"><w:pPr><w:numPr><w:numId w:val="1"/></w:numPr></w:pPr></w:style>'),
  'word/numbering.xml':numbering(lvl(0)+lvl(1))
 }));
 assert.equal(partial.blocks[1].list.group,1);assert.equal(partial.blocks[1].list.depth,1);prepare(partial.blocks);
});
test('style chains are bounded and report cycles, missing styles, duplicates and unsupported typography',()=>{
 for(const source of [
  '<w:style w:styleId="A"><w:basedOn w:val="A"/></w:style>',
  '<w:style w:styleId="A"><w:basedOn w:val="Missing"/></w:style>',
  '<w:style w:styleId="A"/><w:style w:styleId="A"/>',
  Array.from({length:20},(_,i)=>'<w:style w:styleId="'+(i?'B'+i:'A')+'"><w:basedOn w:val="B'+(i+1)+'"/></w:style>').join('')
 ]){
  const report=previewDocx(make(p('Text','<w:pStyle w:val="A"/>'),{'word/styles.xml':styles(source)}));assert.ok(report.warnings.includes('STYLE_CHAIN_REVIEW'));
 }
 const report=previewDocx(make(p('', '',run('Color','<w:color w:val="FF0000"/>'))));assert.ok(report.warnings.includes('INLINE_FORMAT_REVIEW'));
 const toggles=previewDocx(make(p('Text','<w:pStyle w:val="A"/>'),{'word/styles.xml':styles('<w:style w:styleId="B"><w:rPr><w:b/></w:rPr></w:style><w:style w:styleId="A"><w:basedOn w:val="B"/><w:rPr><w:b/></w:rPr></w:style>')}));
 assert.ok(toggles.warnings.includes('STYLE_TOGGLE_REVIEW'));
});
test('structured tables keep headers, horizontal/vertical merges and empty cells',()=>{
 const table='<w:tbl><w:tr><w:trPr><w:tblHeader/></w:trPr>'+tableCell('Head','<w:gridSpan w:val="2"/>')+'</w:tr><w:tr>'+tableCell('Merged','<w:vMerge w:val="restart"/>')+tableCell('Right')+'</w:tr><w:tr>'+tableCell('','<w:vMerge/>')+tableCell('')+'</w:tr></w:tbl>';
 const report=previewDocx(make(p('Before')+table+p('After'))),doc=prepare(report.blocks).content;
 assert.deepEqual(doc.content.map(n=>n.type),['paragraph','table','paragraph']);
 const grid=planTableGrid(doc.content[1]);assert.equal(grid.rows,3);assert.equal(grid.columns,2);
 assert.ok(grid.anchors.some(a=>a.header&&a.colSpan===2));assert.ok(grid.anchors.some(a=>a.rowSpan===2));
 assert.ok(report.warnings.includes('TABLE_APPEARANCE_REVIEW'));assert.equal(report.blocks[1].text,'Head\nMerged\nRight');
});
test('unrepresentable/oversized tables fail explicitly without partial preview',()=>{
 const cases=[
  '<w:tbl><w:tr>'+tableCell('A')+'</w:tr><w:tr>'+tableCell('B')+tableCell('C')+'</w:tr></w:tbl>',
  '<w:tbl><w:tr>'+tableCell('A','<w:vMerge/>')+'</w:tr></w:tbl>',
  '<w:tbl><w:tr>'+tableCell('A','<w:gridSpan w:val="21"/>')+'</w:tr></w:tbl>',
  '<w:tbl><w:tr><w:tc>'+p('A')+'<w:tbl><w:tr>'+tableCell('B')+'</w:tr></w:tbl></w:tc></w:tr></w:tbl>'
 ];for(const table of cases)assert.throws(()=>previewDocx(make(p('Before')+table)),e=>['DOCX_TABLE_UNSUPPORTED','DOCX_TABLE_LIMIT'].includes(e.code));
});
test('safe links and footnotes preserve UTF-16 positions without any network access',()=>{
 const rels='<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="safe" Type="'+R+'/hyperlink" TargetMode="External" Target="https://example.invalid/a"/><Relationship Id="bad" Type="'+R+'/hyperlink" TargetMode="External" Target="javascript:alert(1)"/></Relationships>';
 const foot='<w:footnotes xmlns:w="'+W+'"><w:footnote w:id="1">'+p('Note scientifique')+'</w:footnote></w:footnotes>';
 const body=p('','',run('A😀')+'<w:hyperlink r:id="safe">'+run('lien','<w:b/>')+'</w:hyperlink><w:r><w:footnoteReference w:id="1"/></w:r><w:hyperlink r:id="bad">'+run('fin')+'</w:hyperlink>');
 const originalFetch=globalThis.fetch;globalThis.fetch=()=>{throw Error('Network forbidden');};
 try{
  const report=previewDocx(make(body,{'word/_rels/document.xml.rels':rels,'word/footnotes.xml':foot}));
  assert.equal(report.blocks[0].text,'A😀lienfin');assert.deepEqual(report.blocks[0].links,[{from:3,to:7,href:'https://example.invalid/a'}]);
  assert.deepEqual(report.blocks[0].notes,[{at:7,body:'Note scientifique'}]);assert.ok(report.warnings.includes('LINK_REVIEW'));
  const doc=prepare(report.blocks).content;assert.equal(doc.content[0].content[2].type,'editorialNote');assert.equal(doc.content[0].content[1].marks[1].type,'link');
 }finally{globalThis.fetch=originalFetch;}
});
test('strict server validation refuses malformed links, notes, depths, tables and hidden budgets',()=>{
 const b={kind:'paragraph',text:'A😀BC'};
 for(const extra of [
  {links:[{from:0,to:1,href:'file:///etc/passwd'}]}, {links:[{from:1,to:2,href:'https://example.invalid'}]},
  {links:[{from:0,to:3,href:'https://a.invalid'},{from:1,to:4,href:'https://b.invalid'}]},
  {notes:[{at:2,body:'Note'}]}, {notes:[{at:0,body:'x'.repeat(2001)}]}, {notes:[{at:0,body:'bad\ncontrol'}]},
  {list:{kind:'decimal',group:1,ordinal:1,depth:9}}, {list:{kind:'decimal',group:1,ordinal:1,depth:1}},
  {html:'<script>'}
 ])assert.throws(()=>prepare([{...b,...extra}]),e=>e.code==='DOCX_BLOCKS_INVALID');
 const cell={colspan:1,rowspan:1,paragraphs:[{kind:'paragraph',text:'x'.repeat(9000)}]};
 const table={kind:'table',text:Array(12).fill(cell.paragraphs[0].text).join('\n'),rows:Array.from({length:12},()=>[cell])};
 assert.throws(()=>prepare([table]),e=>e.code==='DOCX_TEXT_TOO_LARGE');
 assert.throws(()=>planCompleteDocxImport({blocks:[table],truncated:false},'one'),e=>e.code==='DOCX_STRUCTURE_TOO_LARGE');
});
test('long manuscript with nested lists segments atomically and imports every source block once',()=>{
 const blocks=[];
 for(let i=0;i<500;i++)blocks.push({kind:'paragraph',text:'Parent '+i,list:{kind:'decimal',group:1,ordinal:i+5}},
  {kind:'paragraph',text:'Enfant 😀 '+i,list:{kind:'bullet',group:2,ordinal:i+1,depth:1}});
 const before=JSON.stringify(blocks),plan=planCompleteDocxImport({blocks,truncated:false},'one');
 assert.ok(plan.parts.length>5);assert.ok(plan.parts.every(part=>(part.blocks[0].list.depth??0)===0));
 assert.deepEqual(plan.parts.flatMap(p=>p.blocks),blocks);
 for(const batch of plan.batches){
  const chapters=batch.parts.map(p=>({title:p.title,blocks:p.blocks}));
  if(chapters.length===1)prepare(chapters[0].blocks);else prepareReviewedDocxBatch({sourceName:id+'-corpus.docx',batchId:id,confirm:'IMPORT_REVIEWED_DOCX_BATCH',acknowledged:true,truncated:false,chapters});
 }
 assert.equal(JSON.stringify(blocks),before);
});
test('long paragraphs preserve marks, notes, links and list continuation across safe slices',()=>{
 const text='Ab😀'.repeat(5000),source=p('',''+num(1),'<w:hyperlink r:id="a">'+run(text,'<w:i/>')+'</w:hyperlink>');
 const report=previewDocx(make(source,{'word/numbering.xml':numbering(lvl(0)), 'word/_rels/document.xml.rels':'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="a" Type="'+R+'/hyperlink" TargetMode="External" Target="https://example.invalid"/></Relationships>'}));
 assert.equal(report.blocks.map(b=>b.text).join(''),text);assert.ok(report.blocks[1].list.continuation);
 const doc=prepare(report.blocks).content;assert.equal(doc.content[0].content.length,1);assert.equal(doc.content[0].content[0].content.length,3);
 assert.equal(plainText(doc).replace(/\n/g,''),text);
});
test('DOCX round-trip and PDF/Markdown preserve representative mixed manuscript content',async()=>{
 const original={type:'doc',content:[
  {type:'heading',attrs:{level:2},content:[{type:'text',text:'Section scientifique'}]},
  {type:'paragraph',content:[{type:'text',text:'Texte français English',marks:[{type:'bold'}]},{type:'editorialNote',attrs:{kind:'note',body:'Une preuve à revoir'}}]},
  {type:'orderedList',attrs:{start:7},content:[{type:'listItem',content:[{type:'paragraph',content:[{type:'text',text:'Parent unique'}]},{type:'bulletList',content:[{type:'listItem',content:[{type:'paragraph',content:[{type:'text',text:'Enfant unique'}]}]}]}]}]},
  {type:'table',content:[{type:'tableRow',content:[{type:'tableCell',attrs:{colspan:2,rowspan:1},content:[{type:'paragraph',content:[{type:'text',text:'Cellule unique'}]}]}]}]},
  {type:'paragraph',content:[{type:'text',text:'Lien sûr',marks:[{type:'link',attrs:{href:'https://example.invalid'}}]}]}
 ]};
 const before=JSON.stringify(original),bytes=renderDocx('Livre corpus',[{title:'Chapitre corpus',content:original}]);
 const report=previewDocx(bytes),imported=prepare(report.blocks).content;
 for(const phrase of ['Section scientifique','Texte français English','Parent unique','Enfant unique','Cellule unique','Lien sûr'])assert.ok(plainText(imported).includes(phrase),phrase);
 const second=unzipSync(renderDocx('Reprise',[{title:'Chapitre',content:imported}]));
 assert.match(strFromU8(second['word/numbering.xml']),/<w:start w:val="7"/);
 assert.match(strFromU8(second['word/footnotes.xml']),/Une preuve à revoir/);
 assert.match(strFromU8(second['word/document.xml']),/<w:gridSpan w:val="2"/);
 const md=renderMarkdown('Corpus',[{title:'Chapitre',content:imported}]);assert.ok(md.includes('Cellule unique')&&md.includes('Une preuve à revoir'));
 const pdf=await renderReadingPdf('Corpus',[{title:'Chapitre',content:imported}]);assert.equal(Buffer.from(pdf.subarray(0,5)).toString(),'%PDF-');
 assert.equal(JSON.stringify(original),before);assert.equal(report.verifiedFidelity,false);assert.equal(report.readyForPublication,false);
});
test('unsafe XML and notes metadata budgets fail before processing',()=>{
 for(const [name,value,code] of [
  ['word/styles.xml','<!DOCTYPE s [<!ENTITY a "bad">]><w:styles xmlns:w="'+W+'"/>','DOCX_UNSAFE_XML'],
  ['word/footnotes.xml','x'.repeat(2*1024*1024+1),'DOCX_ARCHIVE_LIMIT'],
  ['word/document.xml','<w:document xmlns:w="'+W+'"><bad>','DOCX_INVALID_XML']
 ])assert.throws(()=>previewDocx(make(p('Text'),{[name]:value})),e=>e.code===code);
});
test('PDF reading corpus spans many pages, emits every sentinel, and rejects missing glyphs',async()=>{
 const chapters=Array.from({length:15},(_,c)=>({title:'Chapitre '+c,content:{type:'doc',content:Array.from({length:30},(_,i)=>({type:'paragraph',content:[{type:'text',text:'Sentinel '+c+' '+i+' : '+('Texte français et English. '.repeat(12))}]}))}}));
 const original=PDFDocument.prototype.text,calls=[];
 PDFDocument.prototype.text=function(value,...args){calls.push(String(value));return original.call(this,value,...args);};
 let bytes;try{bytes=await renderReadingPdf('Corpus long',chapters);}finally{PDFDocument.prototype.text=original;}
 const output=calls.join('');
 for(let c=0;c<15;c++)for(let i=0;i<30;i++)assert.ok(output.includes('Sentinel '+c+' '+i+' :'));
 assert.ok((Buffer.from(bytes).toString('latin1').match(/\/Type \/Page\b/g)||[]).length>15);
 await assert.rejects(()=>renderReadingPdf('Glyphes',[{title:'Unicode',content:{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'😀'}]}]}}]),e=>e.codepoints==='U+1F600');
});
test('notes, cell paragraphs and serialized links consume planner budgets',()=>{
 const blocks=Array.from({length:201},(_,i)=>({kind:'paragraph',text:'x',notes:[{at:1,body:'Note '+i}]}));
 const plan=planCompleteDocxImport({blocks,truncated:false},'one');assert.ok(plan.parts.length>1);
 for(const part of plan.parts)prepare(part.blocks);
 const one={kind:'paragraph',text:'x'.repeat(128),links:Array.from({length:128},(_,i)=>({from:i,to:i+1,href:'https://example.invalid/'+('a'.repeat(1900))}))};
 const large=planCompleteDocxImport({blocks:Array.from({length:8},()=>one),truncated:false},'one');
 assert.ok(large.batches.length>1);
 for(const batch of large.batches)assert.ok(new TextEncoder().encode(JSON.stringify(batch)).length<800000);
 const oversized=Array.from({length:181},(_,i)=>({kind:'paragraph',text:'x',list:{kind:'decimal',group:1,ordinal:i+1,...(i?{depth:1}:{})}}));
 assert.throws(()=>planCompleteDocxImport({blocks:oversized,truncated:false},'one'),e=>e.code==='DOCX_STRUCTURE_TOO_LARGE');
});
