import {isList,MAX_NATIVE_LIST_DEPTH} from './native-list-numbering.ts';
import {orderedListStart} from './docx-list-format.ts';
import PDFDocument from 'pdfkit';
import {assertValidDocument,safeExternalHref,planTableGrid,tableColumnWidths,effectiveParagraphLayout,editorialParagraphStyle,numberTableCaptions,numberEquations,tableInventory,EDITORIAL_PARAGRAPH_STYLES,scientificStyle,numberEditorialNotes} from '@bookstudio/domain';
import type {ExportChapter} from './docx-export';
import {registerUnicodeFonts,unicodeRuns,UnsupportedPdfGlyph,type FontStyle} from './pdf-unicode-fonts.ts';
export {UnsupportedPdfGlyph} from './pdf-unicode-fonts.ts';

type Node = {type?:string;noteNumber?:number;text?:string;attrs?:{level?:number;start?:number};
  marks?:Array<{type?:string;attrs?:{href?:string;color?:string;pt?:number;family?:string}}> ;content?:Node[]};
function plain(node:Node):string {
  if(node.type==='text')return node.text??'';
  if(node.type==='hardBreak')return '\n';
  return (node.content??[]).map(plain).join('');
}
type TextSegment={text:string;marks:Node['marks']};
function segments(node:Node):TextSegment[]{
  if(node.type==='editorialNote')return [{text:'['+node.noteNumber+']',marks:[{type:'superscript'}]}];
  if(node.type==='text')return [{text:node.text??'',marks:node.marks}];
  if(node.type==='hardBreak')return [{text:'\n',marks:[]}];
  return (node.content??[]).flatMap(segments);
}
function richLine(doc:PDFKit.PDFDocument,node:Node,opts:{
  font:FontStyle;size:number;color:string;gap:number;indent?:number;prefix?:string
},fontCache:Map<string,string>){
  const layout=effectiveParagraphLayout(node.attrs);
  const spans=segments(node).filter(span=>span.text.length>0);
  if(spans.some(span=>{const s=scientificStyle(span.marks);return s.color||s.highlight||s.script||s.fontSize!==null||s.fontFamily!==null;})){
    writeScientificLine(doc,spans,layout,opts,fontCache);return;
  }
  if(opts.prefix)spans.unshift({text:opts.prefix,marks:[]});
  if(!spans.length)spans.push({text:' ',marks:[]});
  const fragments:{text:string;font:string;href:string|null;flags:Set<string>}[]=[];
  for(const span of spans){
    const flags=new Set((span.marks??[]).map(mark=>mark.type??''));
    const raw=span.marks?.find(mark=>mark.type==='link')?.attrs?.href;
    const href=raw?safeExternalHref(raw):null;
    const style:FontStyle=flags.has('bold')&&flags.has('italic')?'boldItalic':
      flags.has('bold')?'bold':flags.has('italic')?'italic':opts.font;
    for(const run of unicodeRuns(doc,span.text,style,fontCache as Map<string,any>))
      fragments.push({text:run.text,font:run.font,href,flags});
  }
  for(let i=0;i<fragments.length;i++){
    const span=fragments[i];
    doc.font(span.font).fontSize(opts.size).fillColor(span.href?'#156AB6':opts.color);
    doc.text(span.text,{
      continued:i<fragments.length-1,
      align:layout.textAlign??'left',
      lineGap:layout.lineSpacing===null?3:Math.max(0,doc.currentLineHeight(true)*(layout.lineSpacing-1)),
      paragraphGap:i===fragments.length-1?opts.gap:0,
      indent:i===0?(layout.firstLineIndent??opts.indent??0):0,
      underline:span.flags.has('underline')||Boolean(span.href),
      strike:span.flags.has('strike'),
      link:span.href
    } as PDFKit.Mixins.TextOptions);
  }
}

type TableFragment={text:string;font:string;href:string|null;underline:boolean;strike:boolean;width:number;color:string;highlight:string|null;size:number;shift:number};
const tableSegmenter=new Intl.Segmenter('und',{granularity:'grapheme'});
function formatLines(doc:PDFKit.PDFDocument,spans:TextSegment[],firstWidth:number,width:number,
  baseSize:number,baseFont:FontStyle,baseColor:string,cache:Map<string,string>):TableFragment[][]{
  const lines:TableFragment[][]=[];let line:TableFragment[]=[],used=0,count=0;
  const flush=()=>{lines.push(line);line=[];used=0;};
  for(const span of spans){
    const flags=new Set((span.marks??[]).map(m=>m.type));
    const science=scientificStyle(span.marks);
    const bold=baseFont==='bold'||baseFont==='boldItalic'||flags.has('bold');
    const italic=baseFont==='italic'||baseFont==='boldItalic'||flags.has('italic');
    const style:FontStyle=bold&&italic?'boldItalic':bold?'bold':italic?'italic':'regular';
    const raw=span.marks?.find(m=>m.type==='link')?.attrs?.href;
    const href=raw?safeExternalHref(raw):null;
    const nominal=science.fontSize??baseSize;
    const size=science.script?nominal*.75:nominal;
    const shift=science.script==='superscript'?-nominal*.25:science.script==='subscript'?nominal*.24:0;
    for(const run of unicodeRuns(doc,span.text,style,cache as Map<string,any>,science.fontFamily)){
      doc.font(run.font).fontSize(size);
      for(const {segment} of tableSegmenter.segment(run.text)){
        if(++count>100000)throw new Error('EXPORT_TOO_LARGE');
        if(segment==='\n'||segment==='\r'||segment==='\r\n'){flush();continue;}
        const text=segment==='\t'?'    ':segment;
        const w=doc.widthOfString(text);
        let available=lines.length?width:firstWidth;
        if(used+w>available&&line.length){flush();available=width;}
        if(w>available)throw new Error('EXPORT_TABLE_LAYOUT_UNSUPPORTED');
        const f:TableFragment={text,font:run.font,href,underline:flags.has('underline')||Boolean(href),strike:flags.has('strike'),width:w,
          color:science.color?'#'+science.color:href?'#156AB6':baseColor,highlight:science.highlight?'#'+science.highlight.hex:null,size,shift};
        line.push(f);used+=w;
      }
    }
  }
  flush();return lines;
}
function paintLine(doc:PDFKit.PDFDocument,line:TableFragment[],x:number,y:number,available:number,align:string,justify:boolean,baselineSize?:number){
  const used=line.reduce((n,f)=>n+f.width,0);
  const spaces=justify?line.filter(f=>f.text===' ').length:0;
  const extra=spaces?Math.max(0,available-used)/spaces:0;
  let tx=x+(align==='center'?Math.max(0,available-used)/2:align==='right'?Math.max(0,available-used):0);
  // Coalesce adjacent graphemes with identical styling, preserving explicit whitespace for justification.
  const groups:TableFragment[]=[];
  for(const f of line){
    const last=groups.at(-1);
    if(last&&!spaces&&last.font===f.font&&last.size===f.size&&last.shift===f.shift&&last.href===f.href&&last.color===f.color&&last.highlight===f.highlight&&last.underline===f.underline&&last.strike===f.strike){last.text+=f.text;last.width+=f.width;}
    else groups.push({...f});
  }
  for(const f of groups){
    const w=f.width+(f.text===' '?extra:0);
    const yy=y+f.shift+(baselineSize===undefined?0:(baselineSize-f.size)*.8);
    if(f.highlight)doc.save().rect(tx,yy,w, f.size*1.25).fill(f.highlight).restore();
    doc.font(f.font).fontSize(f.size).fillColor(f.color);
    doc.text(f.text,tx,yy,{lineBreak:false,underline:f.underline,strike:f.strike,link:f.href} as PDFKit.Mixins.TextOptions);
    tx+=w;
  }
}
function writeScientificLine(doc:PDFKit.PDFDocument,spans:TextSegment[],layout:ReturnType<typeof effectiveParagraphLayout>,
  opts:{font:FontStyle;size:number;color:string;gap:number;indent?:number;prefix?:string},cache:Map<string,string>){
  if(opts.prefix)spans=[{text:opts.prefix,marks:[]},...spans];
  const left=doc.page.margins.left,full=doc.page.width-left-doc.page.margins.right;
  const indent=layout.firstLineIndent??opts.indent??0;
  const lines=formatLines(doc,spans,full-indent,full,opts.size,opts.font,opts.color,cache);
  const mixedSizes=spans.some(span=>scientificStyle(span.marks).fontSize!==null);
  const align=layout.textAlign??'left';
  for(const [i,line] of lines.entries()){
    // Reserve enough vertical room for the largest glyph and script offsets.
    const largest=mixedSizes?line.reduce((max,f)=>Math.max(max,f.size+Math.abs(f.shift)),opts.size):opts.size;
    const height=largest*(mixedSizes?1.8:1.55)*(layout.lineSpacing??1);
    if(doc.y+height>doc.page.height-doc.page.margins.bottom-4)doc.addPage();
    const top=doc.y,offset=i===0?indent:0;
    paintLine(doc,line,left+offset,top+largest*.25,full-offset,align,align==='justify'&&i<lines.length-1,mixedSizes?largest:undefined);
    doc.x=left;doc.y=top+height;
  }
  doc.y+=opts.gap;
}
/** Geometry is shared by row measurement and drawing, including script offsets.
 * Preserve a 16pt minimum for ordinary rows; reserve additional space for
 * larger fragments before choosing a page. No arbitrary clipping. */
export function tableLineMetrics(line:readonly {size:number;shift:number}[]){
 const baseline=line.reduce((max,f)=>Math.max(max,f.size),9);
 const top=line.reduce((min,f)=>Math.min(min,f.shift+(baseline-f.size)*.8),0);
 const bottom=line.reduce((max,f)=>Math.max(max,f.shift+(baseline-f.size)*.8+f.size*1.5),0);
 return {baseline,offset:2-top,height:Math.max(16,Math.ceil(bottom-top+4))};
}
function tableCellLines(doc:PDFKit.PDFDocument,cell:Node,width:number,header:boolean,cache:Map<string,string>):TableFragment[][] {
  const usable=width-10;
  if(usable<8)throw new Error('EXPORT_TABLE_LAYOUT_UNSUPPORTED');
  const lines=(cell.content??[]).flatMap(p=>formatLines(doc,segments(p),usable,usable,9,header?'bold':'regular','#20252D',cache));
  if(lines.length>1000)throw new Error('EXPORT_TABLE_LAYOUT_UNSUPPORTED');
  return lines.length?lines:[[]];
}
type PaginationAnchor={row:number;rowSpan:number;header:boolean};
type TablePageStep={start:number;end:number;newPage:boolean;repeatHeader:boolean};
/** Pure preflight: never divide a connected rowspan group or emit a lonely header.
 * A repeated header is a render-only projection of row zero. */
export function tablePaginationPlan(heights:readonly number[],anchors:readonly PaginationAnchor[],capacity:number,initialAvailable:number):TablePageStep[]{
 const first=anchors.filter(a=>a.row===0);
 const repeat=heights.length>1&&first.length>0&&first.every(a=>a.header&&a.rowSpan===1);
 const groups:{start:number;end:number;height:number}[]=[];
 for(let start=0;start<heights.length;){
  // Keep the original header and the first complete body group together.
  let end=repeat&&start===0?2:start+1;
  for(let row=start;row<end;row++)for(const a of anchors)if(a.row===row)end=Math.max(end,row+a.rowSpan);
  groups.push({start,end,height:heights.slice(start,end).reduce((x,y)=>x+y,0)});
  start=end;
 }
 let available=Math.min(capacity,initialAvailable);
 const plan:TablePageStep[]=[];
 for(const group of groups){
  const repeatedHeight=repeat&&group.start>0?heights[0]:0;
  // Preflight all groups, even if the current page happens to have room.
  if(group.height+repeatedHeight>capacity)throw Error('EXPORT_TABLE_LAYOUT_UNSUPPORTED');
  const newPage=group.height>available;
  const repeatHeader=newPage&&repeatedHeight>0;
  if(newPage)available=capacity;
  available-=group.height+(repeatHeader?repeatedHeight:0);
  plan.push({start:group.start,end:group.end,newPage,repeatHeader});
 }
 return plan;
}
function writeTable(doc:PDFKit.PDFDocument,node:Node,cache:Map<string,string>) {
  const grid=planTableGrid(node),left=doc.page.margins.left;
  const widths=tableColumnWidths(grid,doc.page.width-left-doc.page.margins.right);
  const offsets=[left];for(const width of widths)offsets.push(offsets.at(-1)!+width);
  const height=Array<number>(grid.rows).fill(26);
  const cells=grid.anchors.map(a=>{
    const rowCells=grid.anchors.filter(x=>x.row===a.row);
    const cell=node.content![a.row].content![rowCells.indexOf(a)];
    const width=offsets[a.column+a.colSpan]-offsets[a.column];
    const lines=tableCellLines(doc,cell,width,a.header,cache);
    const metrics=lines.map(tableLineMetrics);
    return {a,width,lines,metrics,required:Math.max(26,metrics.reduce((sum,m)=>sum+m.height,12))};
  });
  for(const {a,required} of cells.filter(c=>c.a.rowSpan===1))height[a.row]=Math.max(height[a.row],required);
  for(const {a,required} of cells.filter(c=>c.a.rowSpan>1)){
    const actual=height.slice(a.row,a.row+a.rowSpan).reduce((x,y)=>x+y,0);
    if(actual<required)height[a.row+a.rowSpan-1]+=required-actual;
  }
  const pageCapacity=doc.page.height-doc.page.margins.top-doc.page.margins.bottom-10;
  const plan=tablePaginationPlan(height,grid.anchors,pageCapacity,doc.page.height-doc.page.margins.bottom-5-doc.y);
  function drawRows(start:number,end:number){
    const groupHeight=height.slice(start,end).reduce((x,y)=>x+y,0);
    const top=doc.y;
    const y=[top];for(let row=start;row<end;row++)y.push(y.at(-1)!+height[row]);
    for(const {a,width,lines,metrics} of cells.filter(c=>c.a.row>=start&&c.a.row<end)){
      const x=offsets[a.column],cy=y[a.row-start],h=y[a.row+a.rowSpan-start]-cy;
      doc.save();
      if(a.header)doc.rect(x,cy,width,h).fill('#E7EFF2');
      doc.rect(x,cy,width,h).lineWidth(.5).strokeColor('#A9B9C1').stroke();
      let lineY=cy+6;
      for(const [i,line] of lines.entries()){
        const metric=metrics[i];
        paintLine(doc,line,x+5,lineY+metric.offset,width-10,'left',false,metric.baseline);
        lineY+=metric.height;
      }
      doc.restore();
    }
    doc.x=left;doc.y=top+groupHeight;
  }
  for(const step of plan){
    if(step.newPage)doc.addPage();
    if(step.repeatHeader)drawRows(0,1);
    drawRows(step.start,step.end);
  }
  doc.y+=10;
}

function writeList(doc:PDFKit.PDFDocument,node:Node,fontCache:Map<string,string>,depth=0){
 if(depth>MAX_NATIVE_LIST_DEPTH)throw Error('EXPORT_LIST_DEPTH_UNSUPPORTED');
 for(const [i,item] of (node.content??[]).entries()){
  if(item.type!=='listItem'||item.content?.[0]?.type!=='paragraph')throw Error('EXPORT_LIST_STRUCTURE_UNSUPPORTED');
  const mark=node.type==='orderedList'?(orderedListStart(node.attrs?.start)+i)+'. ':'• ';
  for(const [index,child] of item.content.entries()){
   if(isList(child)){writeList(doc,child,fontCache,depth+1);continue;}
   if(child.type!=='paragraph')throw Error('EXPORT_LIST_STRUCTURE_UNSUPPORTED');
   richLine(doc,child,{font:'regular',size:11.5,color:'#20252D',gap:5,indent:14+depth*18+(index===0?0:14),prefix:index===0?mark:undefined},fontCache);
  }
 }
}
function writeBlocks(doc:PDFKit.PDFDocument,node:Node,fontCache:Map<string,string>) {
  if(node.type==='pageBreak'){doc.addPage();return;}
  if(node.type==='table'){writeTable(doc,node,fontCache);return;}
  if(node.type==='paragraph'){
    const role=editorialParagraphStyle(node.attrs),preset=role?EDITORIAL_PARAGRAPH_STYLES[role]:null;
    richLine(doc,node,{font:'regular',size:preset?.pt??11.5,color:preset?'#'+preset.color:'#20252D',gap:preset?.gap??10},fontCache);
  } else if(node.type==='heading') {
    const level=Math.max(1,Math.min(3,Number(node.attrs?.level??1)));
    const size=level===1?20:level===2?15:13;
    doc.moveDown(.55);
    richLine(doc,node,{font:'bold',size,color:'#182B39',gap:8},fontCache);
  } else if(node.type==='blockquote'){
    richLine(doc,node,{font:'italic',size:11,color:'#596C73',gap:10,indent:18},fontCache);
  } else if(node.type==='codeBlock'){
    richLine(doc,node,{font:'regular',size:9,color:'#253D4C',gap:12},fontCache);
  } else if(node.type==='bulletList'||node.type==='orderedList') {
    writeList(doc,node,fontCache);
    doc.moveDown(.4);
  } else if(node.type==='horizontalRule') {
    const y=doc.y+6;
    doc.strokeColor('#ccd7d5').moveTo(65,y).lineTo(530,y).stroke();doc.moveDown(1);
  } else {
    for(const child of node.content??[])writeBlocks(doc,child,fontCache);
  }
}

/**
 * Generate a printable PDF for a verified immutable snapshot only.
 * Contents are private and never written to temporary/public files.
 */
export async function renderReadingPdf(bookTitle:string,chapters:ExportChapter[],options?:{chapterPreview?:boolean;onPageCount?:(pages:number)=>void}):Promise<Uint8Array> {
  if(!chapters.length || chapters.length>500)throw new Error('EXPORT_EMPTY');
  const doc=new PDFDocument({size:'A4',margin:65,bufferPages:false,
    info:{Title:bookTitle,Author:'BookStudio AI by DTSC',Subject:'Version du manuscrit'}});
  let pageCount=1;
  doc.on('pageAdded',()=>{pageCount++;});
  registerUnicodeFonts(doc);
  const fontCache=new Map<string,string>();
  const chunks:Buffer[]=[];
  let bytes=0;
  const done=new Promise<Uint8Array>((resolve,reject)=>{
    doc.on('data',(chunk:Buffer)=>{
      bytes+=chunk.length;
      if(bytes>25*1024*1024) {reject(new Error('EXPORT_TOO_LARGE')); doc.destroy();}
      else chunks.push(Buffer.from(chunk));
    });
    doc.on('error',reject);
    doc.on('end',()=>resolve(new Uint8Array(Buffer.concat(chunks))));
  });
  try{
    if(!options?.chapterPreview){
    richLine(doc,{type:'text',text:bookTitle},{font:'bold',size:27,color:'#142C39',gap:20},fontCache);
    richLine(doc,{type:'text',text:'BOOKSTUDIO AI BY DTSC · ÉDITION DE LECTURE'},{font:'regular',size:9,color:'#678079',gap:10},fontCache);
    const hasParts=chapters.some(chapter=>Boolean(chapter.partTitle));
    if(hasParts){
      doc.moveDown(2);
      richLine(doc,{type:'text',text:'TABLE DES MATIÈRES'},
        {font:'bold',size:17,color:'#142C39',gap:16},fontCache);
      // Intentionally omit page numbers: PDFKit paginates chapters and long
      // contents dynamically. Never present guessed page references as fact.
      for(const chapter of chapters){
        if(chapter.partTitle)richLine(doc,{type:'text',text:chapter.partTitle},
          {font:'bold',size:12,color:'#2C7E73',gap:8},fontCache);
        richLine(doc,{type:'text',text:chapter.title},
          {font:'regular',size:10.5,color:'#263846',gap:7,
            indent:chapter.withinPart?18:0},fontCache);
      }
      doc.addPage();
    }else doc.moveDown(3);
    const groups=chapters.map((chapter,index)=>{assertValidDocument(chapter.content,true);return {chapter,index,entries:tableInventory(chapter.content).entries};}).filter(g=>g.entries.length);
    if(groups.length){
      richLine(doc,{type:'text',text:'LISTE DES TABLEAUX'},{font:'bold',size:17,color:'#142C39',gap:16},fontCache);
      for(const g of groups){try{
        richLine(doc,{type:'text',text:'Chapitre '+(g.index+1)+' — '+g.chapter.title},{font:'bold',size:12,color:'#2C7E73',gap:8},fontCache);
        for(const e of g.entries)richLine(doc,{type:'text',text:e.number+' — '+e.description},{font:'regular',size:10.5,color:'#263846',gap:7},fontCache);
      }catch(error){if(error instanceof UnsupportedPdfGlyph)error.chapterNumber=g.index+1;throw error;}}
      doc.addPage();
    }
    }
    let nextNote=1;
    for(let index=0;index<chapters.length;index++){
      const chapter=chapters[index];
      assertValidDocument(chapter.content,true);
      if(index>0)doc.addPage();
      try{
        if(chapter.partTitle)richLine(doc,{type:'text',text:chapter.partTitle},
          {font:'bold',size:21,color:'#2C7E73',gap:13},fontCache);
        richLine(doc,{type:'text',text:chapter.title},{font:'bold',size:18,color:'#142C39',gap:16},fontCache);
        const p=numberEditorialNotes(chapter.content,nextNote);nextNote=p.next;
        for(const item of ((numberEquations(numberTableCaptions(p.document)) as Node).content??[]))writeBlocks(doc,item,fontCache);
        if(p.notes.length){
          doc.moveDown(.7);
          richLine(doc,{type:'text',text:'Notes'},{font:'bold',size:13,color:'#142C39',gap:8},fontCache);
          for(const note of p.notes)richLine(doc,{type:'text',text:'['+note.number+'] '+note.body},{font:'regular',size:9.5,color:'#20252D',gap:6},fontCache);
        }
      }catch(error){
        if(error instanceof UnsupportedPdfGlyph)error.chapterNumber=index+1;
        throw error;
      }
    }
    doc.end();
    const result=await done;options?.onPageCount?.(pageCount);return result;
  }catch(err){
    doc.destroy();
    // Avoid an unhandled rejection from PDFKit's async event if generation fails.
    done.catch(()=>undefined);
    throw err;
  }
}

/** Additional limits for an optional synchronous dry run, not the actual export. */
export function assertPdfPreflightBudget(chapters:number,textBytes:number,contentBytes:number):void{
 if(chapters>100||textBytes>1024*1024||contentBytes>4*1024*1024)throw Error('PDF_PREFLIGHT_LIMIT');
}
export type PdfPreflightReport={scope:'reading-pdf';pageCount:number;byteLength:number};
/** Use exactly the reading PDF renderer. Never persist or return the generated bytes. */
export async function checkReadingPdf(bookTitle:string,chapters:ExportChapter[]):Promise<PdfPreflightReport>{
 let pageCount=0;
 const bytes=await renderReadingPdf(bookTitle,chapters,{onPageCount:n=>{pageCount=n;}});
 if(!Number.isSafeInteger(pageCount)||pageCount<1||bytes.length<5||Buffer.from(bytes.subarray(0,5)).toString('ascii')!=='%PDF-')throw Error('EXPORT_FAILED');
 return {scope:'reading-pdf',pageCount,byteLength:bytes.length};
}
