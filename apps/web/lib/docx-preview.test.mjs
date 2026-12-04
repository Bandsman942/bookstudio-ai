import test from 'node:test';
import assert from 'node:assert/strict';
import {zipSync,strToU8} from 'fflate';
import {inspectDocxContainer,previewDocx,DocxPreviewError,paragraphPieces} from './docx-preview.ts';

const word='<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Premier paragraphe</w:t></w:r></w:p></w:body></w:document>';
const types='<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>';
const docx=(extra={})=>zipSync({
  '[Content_Types].xml':strToU8(types),
  'word/document.xml':strToU8(word),...extra
},{level:0});
function rejects(blob,code){
  assert.throws(()=>inspectDocxContainer(blob),e=>e instanceof DocxPreviewError&&e.code===code);
}
test('valid DOCX container accepted, no decompression of unrelated media',()=>{
  const input=docx({'word/media/photo.png':new Uint8Array(1000)});
  const entries=inspectDocxContainer(input);
  assert.ok(entries.some(e=>e.name==='word/document.xml'));
  assert.ok(entries.some(e=>e.name==='word/media/photo.png'));
  assert.throws(()=>previewDocx(input),e=>e.code==='DOCX_BROWSER_ONLY');
});
test('refuses empty, PDF and arbitrary non-ZIP files',()=>{
  rejects(new Uint8Array(0),'DOCX_INVALID_CONTAINER');
  rejects(strToU8('%PDF-1.7'),'DOCX_INVALID_CONTAINER');
  rejects(strToU8('not a docx'),'DOCX_INVALID_CONTAINER');
});
test('refuses missing Word document or content types',()=>{
  const input=zipSync({'word/file.xml':strToU8('bad')},{level:0});
  rejects(input,'DOCX_NOT_WORD');
});
test('refuses macros and active files',()=>{
  rejects(docx({'word/vbaProject.bin':strToU8('macro')}),'DOCX_ACTIVE_CONTENT');
  rejects(docx({'word/media/script.js':strToU8('bad')}),'DOCX_ACTIVE_CONTENT');
});
test('rejects oversized compressed archive before expanding any content',()=>{
  rejects(new Uint8Array(20*1024*1024+1),'DOCX_INVALID_CONTAINER');
});
test('rejects unsafe central directory paths and duplicate names',()=>{
  rejects(docx({'../steal.txt':strToU8('evil')}),'DOCX_UNSAFE_ARCHIVE');
  rejects(docx({'word/../evil.xml':strToU8('evil')}),'DOCX_UNSAFE_ARCHIVE');
});
test('rejects archives with massive claimed expansion',()=>{
  const input=zipSync({'[Content_Types].xml':strToU8(types),
    'word/document.xml':strToU8('A'.repeat(300000))},{level:9});
  rejects(input,'DOCX_ARCHIVE_LIMIT');
});
test('rejects ZIP64 sentinel in compressed size before calling the ZIP decoder',()=>{
 const bytes=docx(),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 for(let i=0;i<bytes.length-46;i++)if(view.getUint32(i,true)===0x02014b50){view.setUint32(i+20,0xffffffff,true);break;}
 rejects(bytes,'DOCX_ARCHIVE_LIMIT');
 assert.throws(()=>previewDocx(bytes),e=>e.code==='DOCX_ARCHIVE_LIMIT');
});

test('a very long Word paragraph is split without losing any Unicode characters',()=>{
 const original='Congo 😀 — '+('Un texte riche. '.repeat(14000));
 const parts=paragraphPieces(original);
 assert.ok(parts.length>20);
 assert.ok(parts.every(part=>part.length<=9000));
 assert.equal(parts.join(''),original);
});
test('valid UTF-16 surrogate pairs remain intact at split boundaries',()=>{
 const full='a'.repeat(8999)+'😀'+'b'.repeat(9010);
 const parts=paragraphPieces(full);
 assert.equal(parts.join(''),full);
 assert.ok(parts.every(part=>!/[\\uD800-\\uDBFF]$/.test(part)));
});

test('only explicit built-in heading levels H1–H3 are carried through the preview contract',async()=>{
 const {wordHeadingLevel,isUnsupportedWordHeading}=await import('./docx-heading-level.ts');
 for(const [style,level] of [['Heading1',1],['Titre 2',2],['heading_3',3],['TITRE-1',1]])assert.equal(wordHeadingLevel(style),level);
 for(const style of ['Heading4','Titre9','MyHeading1','Heading10','Heading1Custom','Normal',''])assert.equal(wordHeadingLevel(style),null);
 assert.equal(isUnsupportedWordHeading('Titre 4'),true);assert.equal(isUnsupportedWordHeading('Heading9'),true);assert.equal(isUnsupportedWordHeading('Heading1'),false);
});

test('direct Word marks and UTF-16 span slicing are conservative',async()=>{
 const {directDocxMarks,appendDocxSpan,sliceDocxSpans,docxTextRuns}=await import('./docx-inline-formatting.ts');
 assert.deepEqual(directDocxMarks([{name:'b',value:null},{name:'i',value:'0'},{name:'u',value:'single'},{name:'strike',value:'true'},{name:'color',value:'FF0000'}]),{marks:['bold','underline','strike'],unsupported:true});
 assert.deepEqual(directDocxMarks([{name:'u',value:'double'},{name:'b',value:'off'}]),{marks:[],unsupported:true});
 const text='a'.repeat(8999)+'😀'+'z'.repeat(10),spans=[];
 appendDocxSpan(spans,0,8999,['bold']);appendDocxSpan(spans,8999,text.length,['italic']);
 let cursor=0;const joined=paragraphPieces(text).flatMap(part=>{const marks=sliceDocxSpans(spans,cursor,cursor+part.length);cursor+=part.length;return docxTextRuns(part,marks);});
 assert.equal(joined.map(r=>r.text).join(''),text);assert.ok(joined.some(r=>r.text.startsWith('😀')&&r.marks.includes('italic')));
});

test('Word direct paragraph layout maps only exact supported values',async()=>{
 const {directWordLayout}=await import('./docx-paragraph-layout.ts');
 assert.deepEqual(directWordLayout([{name:'jc',attrs:{val:'both'}},{name:'ind',attrs:{firstLine:'480'}},{name:'spacing',attrs:{line:'360',lineRule:'auto'}}]),{layout:{textAlign:'justify',firstLineIndent:24,lineSpacing:1.5},unsupported:false});
 assert.deepEqual(directWordLayout([{name:'jc',attrs:{val:'start'}},{name:'ind',attrs:{firstLine:'241'}},{name:'spacing',attrs:{line:'240',lineRule:'exact'}}]),{layout:{},unsupported:true});
 assert.deepEqual(directWordLayout([{name:'jc',attrs:{val:'left'}},{name:'bidi',attrs:{val:'1'}}]),{layout:{},unsupported:true});
 assert.deepEqual(directWordLayout([{name:'ind',attrs:{firstLine:'0',left:'240'}},{name:'spacing',attrs:{line:'480',before:'120'}}]),{layout:{firstLineIndent:0,lineSpacing:2},unsupported:true});
});

test('simple Word list definitions and continuations are conservative',async()=>{
 const {simpleWordList,nextReviewedList,wordListInteger}=await import('./docx-list-format.ts');
 const decimal={format:'decimal',pattern:'%1.',start:'5',overridden:false,linked:false};
 const def=simpleWordList(decimal);
 assert.deepEqual(def,{kind:'decimal',start:5,normalizedBullet:false});
 for(const patch of [{pattern:'%1)'},{format:'upperRoman'},{overridden:true},{linked:true},{start:null},{start:'0'}])assert.equal(simpleWordList({...decimal,...patch}),null);
 assert.deepEqual(simpleWordList({...decimal,format:'bullet',pattern:'○'}),{kind:'bullet',start:1,normalizedBullet:true});
 const counts=new Map();assert.equal(nextReviewedList(1,def,counts).ordinal,5);
 assert.equal(nextReviewedList(2,def,counts).ordinal,5);
 assert.equal(nextReviewedList(1,def,counts).ordinal,6);
 assert.equal(wordListInteger('0',true),0);assert.equal(wordListInteger('1e2'),null);assert.equal(wordListInteger('2147483648'),null);
});
