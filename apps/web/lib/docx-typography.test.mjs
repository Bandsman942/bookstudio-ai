import test from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {zipSync,strToU8,unzipSync,strFromU8} from 'fflate';
import {previewDocx} from './docx-preview.ts';
import {prepareReviewedDocxImport} from './reviewed-docx-import.ts';
import {prepareReviewedDocxBatch} from './reviewed-docx-batch.ts';
import {planCompleteDocxImport} from './docx-full-plan.ts';
import {validateDocxTypography,typographyMarks} from './docx-typography.ts';
import {renderDocx,renderMarkdown} from './docx-export.ts';
import {renderReadingPdf} from './pdf-export.ts';
import {plainText,scientificStyle} from '@bookstudio/domain';
globalThis.DOMParser=new JSDOM('').window.DOMParser;
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const id='123e4567-e89b-42d3-a456-426614174000';
const run=(text,pr='')=>'<w:r><w:rPr>'+pr+'</w:rPr><w:t>'+text+'</w:t></w:r>';
const p=(runs,pr='')=>'<w:p><w:pPr>'+pr+'</w:pPr>'+runs+'</w:p>';
const fonts=(name='Noto Sans')=>'<w:rFonts w:ascii="'+name+'" w:hAnsi="'+name+'"/>';
const source=(body,style='')=>zipSync({'[Content_Types].xml':strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>'),'word/document.xml':strToU8('<w:document xmlns:w="'+W+'"><w:body>'+body+'</w:body></w:document>'),...(style?{'word/styles.xml':strToU8('<w:styles xmlns:w="'+W+'">'+style+'</w:styles>')}:{})},{level:0});
const prepare=blocks=>prepareReviewedDocxImport({title:'Typographie QA',sourceName:id+'-typography.docx',operationId:id,confirm:'IMPORT_REVIEWED_DOCX',acknowledged:true,truncated:false,blocks});
const rich=fonts()+'<w:b/><w:sz w:val="32"/><w:szCs w:val="32"/><w:color w:val="174c91"/><w:shd w:val="clear" w:color="auto" w:fill="C9F2D2"/><w:vertAlign w:val="superscript"/>';
test('supported Word typography becomes bounded editorial marks without changing text',()=>{
 const report=previewDocx(source(p(run('A😀')+run('science',rich))));
 assert.deepEqual(report.blocks[0].spans,[{from:3,to:10,marks:['bold'],format:{fontFamily:'noto',fontSize:16,color:'blue',highlight:'green',script:'superscript'}}]);
 const prepared=prepare(report.blocks);assert.equal(prepared.text,'A😀science');
 assert.deepEqual(scientificStyle(prepared.content.content[0].content[1].marks),{color:'174C91',highlight:{hex:'C9F2D2',word:'green'},script:'superscript',fontSize:16,fontFamily:'noto'});
 assert.ok(!report.warnings.includes('INLINE_FORMAT_REVIEW'));
});
test('inherited typography resolves character styles and direct automatic resets',()=>{
 const styles='<w:style w:styleId="Base"><w:rPr>'+rich+'</w:rPr></w:style><w:style w:styleId="Child"><w:basedOn w:val="Base"/></w:style><w:style w:type="character" w:styleId="Em"><w:rPr><w:color w:val="6A377E"/></w:rPr></w:style>';
 const report=previewDocx(source(p(run('Inherited')+run('Character','<w:rStyle w:val="Em"/>')+run('Direct',fonts('IBM Plex Sans')+'<w:b w:val="0"/><w:sz w:val="24"/><w:szCs w:val="24"/><w:color w:val="auto"/><w:shd w:val="clear" w:fill="auto"/><w:highlight w:val="none"/><w:vertAlign w:val="baseline"/>'),'<w:pStyle w:val="Child"/>'),styles));
 const spans=report.blocks[0].spans;assert.equal(spans[0].format.color,'blue');assert.equal(spans[1].format.color,'purple');
 assert.deepEqual(spans[2],{from:18,to:24,marks:[],format:{fontFamily:'plex',fontSize:12}});prepare(report.blocks);
});
test('unrepresentable themes, mixed fonts and sizes are reported without approximation',()=>{
 for(const pr of [fonts('Times New Roman'),'<w:rFonts w:ascii="Noto Sans"/>','<w:rFonts w:ascii="Noto Sans" w:hAnsi="IBM Plex Sans"/>',fonts()+'<w:sz w:val="23"/>',fonts()+'<w:sz w:val="24"/><w:szCs w:val="28"/>','<w:color w:val="174C91" w:themeColor="accent1"/>','<w:shd w:val="pct20" w:fill="C9F2D2"/>']){
  const report=previewDocx(source(p(run('Text',pr))));assert.ok(report.warnings.some(w=>['FONT_FAMILY_REVIEW','FONT_SIZE_REVIEW','COLOR_REVIEW'].includes(w)));prepare(report.blocks);
 }
 const report=previewDocx(source(p(run('Theme','<w:rFonts w:asciiTheme="majorHAnsi" w:hAnsiTheme="majorHAnsi"/>')+run('Direct',fonts())),''));assert.equal(report.blocks[0].spans[0].from,5);
 const based='<w:style w:styleId="A"><w:rPr><w:rFonts w:asciiTheme="majorHAnsi" w:hAnsiTheme="majorHAnsi"/></w:rPr></w:style>';
 assert.equal(previewDocx(source(p(run('Direct',fonts()),'<w:pStyle w:val="A"/>'),based)).blocks[0].spans[0].format.fontFamily,'noto');
});
test('list font restrictions stay intact while cell typography and scripts remain supported',()=>{
 const numbered='<w:numPr><w:numId w:val="0"/></w:numPr>';
 const cell='<w:tbl><w:tr><w:tc>'+p(run('Cellule',rich))+'</w:tc></w:tr></w:tbl>';
 assert.equal(prepare(previewDocx(source(cell)).blocks).content.content[0].content[0].content[0].content[0].content[0].marks[1].type,'editorialFontFamily');
 const listBlock={kind:'paragraph',text:'Liste',list:{kind:'decimal',group:1,ordinal:1},spans:[{from:0,to:5,marks:[],format:{fontFamily:'noto'}}]};
 assert.throws(()=>prepare([listBlock]),e=>e.code==='DOCX_BLOCKS_INVALID');
 const good={...listBlock,spans:[{from:0,to:5,marks:[],format:{color:'green',script:'subscript'}}]};prepare([good]);
 // Explicit numbering removal is a root paragraph and can retain fonts.
 assert.equal(previewDocx(source(p(run('Root',rich),numbered))).blocks[0].spans[0].format.fontFamily,'noto');
 const files=unzipSync(source(p(run('Liste',rich),'<w:numPr><w:numId w:val="1"/></w:numPr>')));
 files['word/numbering.xml']=strToU8('<w:numbering xmlns:w="'+W+'"><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>');
 const listReport=previewDocx(zipSync(files,{level:0}));
 assert.ok(listReport.warnings.includes('FONT_FAMILY_REVIEW')&&listReport.warnings.includes('FONT_SIZE_REVIEW'));
 assert.deepEqual(listReport.blocks[0].spans[0].format,{color:'blue',highlight:'green',script:'superscript'});prepare(listReport.blocks);
});
test('strict format validation rejects raw CSS, coercions, nulls, unsafe keys and ranges',()=>{
 for(const format of [null,[],{}, {fontSize:13},{fontSize:'12'},{fontFamily:'Arial'},{color:'#174C91'},{highlight:'red'},{script:'baseline'},{fontFamily:null},{css:'background:url(https://evil.invalid)'},{script:['superscript']}]){
  assert.throws(()=>validateDocxTypography(format));assert.throws(()=>prepare([{kind:'paragraph',text:'abc',spans:[{from:0,to:3,marks:[],format}]}]),e=>e.code==='DOCX_BLOCKS_INVALID');
 }
 assert.throws(()=>prepare([{kind:'paragraph',text:'A😀B',spans:[{from:1,to:2,marks:[],format:{fontSize:12}}]}]));
 assert.deepEqual(typographyMarks({color:'ink'}),[{type:'editorialColor',attrs:{color:'ink'}}]);
});
test('long formatted paragraphs and batch boundaries retain every Unicode range',()=>{
 const text='A😀B'.repeat(5000),report=previewDocx(source(p(run(text,rich))));
 assert.equal(report.blocks.map(b=>b.text).join(''),text);assert.ok(report.blocks.every(b=>b.spans[0].format.fontSize===16));
 const blocks=Array.from({length:400},(_,i)=>({...report.blocks[0],text:'Texte '+i,spans:[{from:0,to:6,marks:[],format:{fontFamily:'noto',fontSize:12}}]}));
 const original=JSON.stringify(blocks),plan=planCompleteDocxImport({blocks,truncated:false},'one');assert.ok(plan.batches.length>1);
 for(const part of plan.parts)assert.ok(prepare(part.blocks).content.content[0].content[0].marks.some(m=>m.type==='editorialFontSize'));
 const batch=prepareReviewedDocxBatch({sourceName:id+'-typography.docx',batchId:id,confirm:'IMPORT_REVIEWED_DOCX_BATCH',acknowledged:true,truncated:false,chapters:[{title:'Chapitre un',blocks:[blocks[0]]},{title:'Chapitre deux',blocks:[blocks[1]]}]});assert.equal(batch.chapters.length,2);
 assert.equal(JSON.stringify(blocks),original);
});
test('DOCX typography round-trips through the real exporter and PDF engine',async()=>{
 const report=previewDocx(source(p(run('Scientifique αβ',rich)))),prepared=prepare(report.blocks),before=JSON.stringify(prepared.content);
 const exported=renderDocx('Livre',[{title:'Chapitre',content:prepared.content}]);
 const xml=strFromU8(unzipSync(exported)['word/document.xml']);for(const fragment of ['w:sz w:val="32"','w:color w:val="174C91"','w:fill="C9F2D2"','w:vertAlign w:val="superscript"'])assert.ok(xml.includes(fragment));
 const again=previewDocx(exported).blocks.find(b=>b.text==='Scientifique αβ');assert.deepEqual(again.spans[0].format,report.blocks[0].spans[0].format);
 const md=renderMarkdown('Livre',[{title:'Chapitre',content:prepared.content}]);assert.ok(md.includes('font-size:16pt')&&md.includes('Scientifique'));
 const pdf=await renderReadingPdf('Livre',[{title:'Chapitre',content:prepared.content}]);assert.equal(Buffer.from(pdf.subarray(0,5)).toString(),'%PDF-');assert.equal(JSON.stringify(prepared.content),before);assert.equal(plainText(prepared.content),'Scientifique αβ');
});
