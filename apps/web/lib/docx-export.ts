import {NativeListNumbering,isList,listIndent,MAX_NATIVE_LIST_DEPTH} from './native-list-numbering.ts';
import {orderedListStart} from './docx-list-format.ts';
import { zipSync, strToU8 } from 'fflate';
import { assertValidDocument, safeExternalHref, planTableGrid, tableColumnWidths, effectiveParagraphLayout, editorialParagraphStyle, numberTableCaptions, numberEquations, tableInventory, EDITORIAL_PARAGRAPH_STYLES, scientificStyle, EDITORIAL_FONT_FAMILIES, numberEditorialNotes, type NumberedEditorialNote } from '@bookstudio/domain';

type Node = {
  type?:string;
  noteNumber?:number;
  text?:string;
  attrs?:{level?:number;start?:number};
  marks?:Array<{type?:string;attrs?:{href?:string;color?:string;pt?:number;family?:string}}>;
  content?:Node[];
};
/** partTitle is frozen by the signed snapshot, never read from the live manuscript. */
export type ExportChapter={title:string;content:unknown;partTitle?:string;withinPart?:boolean};

const escapeXml=(value:string)=>value.replace(/&/g,'&amp;').replace(/</g,'&lt;')
  .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');

function collectLinks(node:Node,map:Map<string,string>) {
  if(node.type==='text'){
    const href=node.marks?.find(mark=>mark.type==='link')?.attrs?.href;
    if(href&&safeExternalHref(href)!==null&&!map.has(href)){
      map.set(href,'rId'+(map.size+2));
    }
  }
  for(const child of node.content??[])collectLinks(child,map);
}

function runs(node:Node,links:Map<string,string>):string {
  if(node.type==='editorialNote')return '<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteReference w:id="'+node.noteNumber+'"/></w:r>';
  if(node.type==='text'){
    const flags=new Set((node.marks??[]).map(mark=>mark.type));
    const href=node.marks?.find(mark=>mark.type==='link')?.attrs?.href;
    const linkId=href?links.get(href):undefined;
    const science=scientificStyle(node.marks);
    const font=science.fontFamily?EDITORIAL_FONT_FAMILIES[science.fontFamily]:null;
    const props=(font?'<w:rFonts w:ascii="'+escapeXml(font)+'" w:hAnsi="'+escapeXml(font)+'" w:cs="'+escapeXml(font)+'" w:eastAsia="'+escapeXml(font)+'"/>':'')+(flags.has('bold')?'<w:b/>':'')+
      (flags.has('italic')?'<w:i/>':'')+
      (flags.has('strike')?'<w:strike/>':'')+
      (flags.has('underline')||linkId?'<w:u w:val="single"/>':'')+
      (science.color||linkId?'<w:color w:val="'+(science.color??'156AB6')+'"/>':'')+
      (science.highlight?'<w:shd w:val="clear" w:color="auto" w:fill="'+science.highlight.hex+'"/>':'')+
      (science.fontSize!==null?'<w:sz w:val="'+(science.fontSize*2)+'"/><w:szCs w:val="'+(science.fontSize*2)+'"/>':'')+
      (science.script?'<w:vertAlign w:val="'+science.script+'"/>':'');
    const run='<w:r>'+(props?'<w:rPr>'+props+'</w:rPr>':'')+
      '<w:t xml:space="preserve">'+escapeXml(node.text??'')+'</w:t></w:r>';
    return linkId?'<w:hyperlink r:id="'+linkId+'">'+run+'</w:hyperlink>':run;
  }
  if(node.type==='hardBreak')return '<w:r><w:br/></w:r>';
  return (node.content??[]).map(child=>runs(child,links)).join('');
}

const paragraph=(inner:string,style?:string,attrs?:unknown,list?:{id:number;depth:number},continuationDepth?:number)=>{
  const p=effectiveParagraphLayout(attrs);
  const props=(style?'<w:pStyle w:val="'+style+'"/>':'')+
    (list?'<w:numPr><w:ilvl w:val="'+list.depth+'"/><w:numId w:val="'+list.id+'"/></w:numPr>':'')+
    (continuationDepth!==undefined?'<w:ind w:left="'+listIndent(continuationDepth)+'"/>':'')+
    (p.lineSpacing!==null?'<w:spacing w:line="'+Math.round(p.lineSpacing*240)+'" w:lineRule="auto"/>':'')+
    (p.firstLineIndent!==null?'<w:ind w:firstLine="'+p.firstLineIndent*20+'"/>':'')+
    (p.textAlign?'<w:jc w:val="'+(p.textAlign==='justify'?'both':p.textAlign)+'"/>':'');
  return '<w:p>'+(props?'<w:pPr>'+props+'</w:pPr>':'')+inner+'</w:p>';
};
const textRun=(value:string)=>'<w:r><w:t xml:space="preserve">'+escapeXml(value)+'</w:t></w:r>';

/** An explicit, searchable table of contents with internal DOCX bookmarks.
 * No invented page numbers: Word repaginates according to user settings. */
function toc(chapters:ExportChapter[]):string{
 if(!chapters.some(c=>c.partTitle))return '';
 const lines=[paragraph(textRun('Table des matières'),'TocTitle')];
 chapters.forEach((chapter,index)=>{
   if(chapter.partTitle)lines.push(paragraph(textRun(chapter.partTitle),'TocPart'));
   lines.push(paragraph('<w:hyperlink w:anchor="BS_Chapter_'+(index+1)+'" w:history="1">'+
     textRun(chapter.title)+'</w:hyperlink>',chapter.withinPart?'TocChapter':'TocUnassigned'));
 });
 return lines.join('')+paragraph('<w:r><w:br w:type="page"/></w:r>');
}

/** Separate front-matter index, never a mutation of chapter prose. */
function docxTableIndex(chapters:ExportChapter[]):string{
 const groups=chapters.map((chapter,index)=>({chapter,index,entries:tableInventory(chapter.content).entries})).filter(g=>g.entries.length);
 if(!groups.length)return '';
 return [paragraph(textRun('Liste des tableaux'),'TocTitle'),...groups.flatMap(g=>[
  paragraph(textRun('Chapitre '+(g.index+1)+' — '+g.chapter.title),'TocPart'),
  ...g.entries.map(e=>paragraph(textRun(e.number+' — '+e.description),'TocChapter'))
 ]),paragraph('<w:r><w:br w:type="page"/></w:r>')].join('');
}
function tableXml(node:Node,links:Map<string,string>):string {
  const grid=planTableGrid(node),widths=tableColumnWidths(grid,9026).map(w=>Math.max(1,Math.floor(w)));
  const at=grid.anchors.map(a=>({a,cell:node.content![a.row].content![grid.anchors.filter(x=>x.row===a.row&&x.column<a.column).length]}));
  const borders=['top','left','bottom','right','insideH','insideV'].map(side=>'<w:'+side+' w:val="single" w:sz="4" w:color="B0BBC1"/>').join('');
  const rows=Array.from({length:grid.rows},(_,r)=>{
    const visible=at.filter(({a})=>a.row<=r&&r<a.row+a.rowSpan).sort((x,y)=>x.a.column-y.a.column);
    const header=r===0&&visible.every(({a})=>a.header&&a.rowSpan===1);
    return '<w:tr>'+(header?'<w:trPr><w:tblHeader/></w:trPr>':'')+visible.map(({a,cell})=>{
      const width=widths.slice(a.column,a.column+a.colSpan).reduce((x,y)=>x+y,0);
      const props='<w:tcW w:w="'+width+'" w:type="dxa"/>'+
        (a.colSpan>1?'<w:gridSpan w:val="'+a.colSpan+'"/>':'')+
        (a.rowSpan>1?(a.row===r?'<w:vMerge w:val="restart"/>':'<w:vMerge/>'):'')+
        (a.header?'<w:shd w:fill="E7EFF2"/>':'');
      return '<w:tc><w:tcPr>'+props+'</w:tcPr>'+
        (a.row===r?(cell.content??[]).map(p=>paragraph(runs(p,links))).join(''):'<w:p/>')+'</w:tc>';
    }).join('')+'</w:tr>';
  }).join('');
  return '<w:tbl><w:tblPr><w:tblW w:w="9026" w:type="dxa"/><w:tblBorders>'+borders+'</w:tblBorders><w:tblLayout w:type="fixed"/></w:tblPr>'+
    '<w:tblGrid>'+widths.map(w=>'<w:gridCol w:w="'+w+'"/>').join('')+'</w:tblGrid>'+rows+'</w:tbl>';
}
function paragraphs(node:Node,links:Map<string,string>,numbering:NativeListNumbering,depth=0):string {
  if(node.type==='table')return tableXml(node,links);
  if(node.type==='paragraph'){const role=editorialParagraphStyle(node.attrs);return paragraph(runs(node,links),role?EDITORIAL_PARAGRAPH_STYLES[role].wordId:undefined,node.attrs);}
  if(node.type==='heading'){
    const level=Math.min(3,Math.max(1,Number(node.attrs?.level??1)));
    return paragraph(runs(node,links),'Heading'+level,node.attrs);
  }
  if(node.type==='blockquote')return paragraph(runs(node,links),'Quote');
  if(node.type==='codeBlock')return paragraph(runs(node,links),'Code');
  if(node.type==='pageBreak')return paragraph('<w:r><w:br w:type="page"/></w:r>');
  if(node.type==='horizontalRule')return paragraph('<w:r><w:t>――――――――――</w:t></w:r>');
  if(isList(node)){
    const ref=numbering.register(node,depth);
    return (node.content??[]).map(item=>{
      if(item.type!=='listItem'||item.content?.[0]?.type!=='paragraph')throw Error('EXPORT_LIST_STRUCTURE_UNSUPPORTED');
      return item.content.map((child,index)=>{
        if(child.type==='paragraph')return paragraph(runs(child,links),undefined,child.attrs,index===0?ref:undefined,index===0?undefined:depth);
        if(isList(child))return paragraphs(child,links,numbering,depth+1);
        throw Error('EXPORT_LIST_STRUCTURE_UNSUPPORTED');
      }).join('');
    }).join('');
  }
  return (node.content??[]).map(child=>paragraphs(child,links,numbering,depth)).join('');
}

export function renderDocx(title:string,chapters:ExportChapter[]):Uint8Array {
  if(!chapters.length)throw new Error('EXPORT_EMPTY');
  const links=new Map<string,string>();
  for(const chapter of chapters){
    assertValidDocument(chapter.content,true);
    collectLinks(chapter.content as Node,links);
  }
  const notes:NumberedEditorialNote[]=[];
  const projected=chapters.map(chapter=>{const p=numberEditorialNotes(chapter.content,notes.length+1);notes.push(...p.notes);return {...chapter,content:numberEquations(numberTableCaptions(p.document))};});
  const numbering=new NativeListNumbering();
  const body=[
    paragraph(textRun(title),'Title'),
    toc(chapters),
    docxTableIndex(chapters),
    ...projected.flatMap((chapter,index)=>[
      index>0?paragraph('<w:r><w:br w:type="page"/></w:r>'):'',
      chapter.partTitle?paragraph(textRun(chapter.partTitle),'PartHeading'):'',
      paragraph('<w:bookmarkStart w:id="'+(index+1)+'" w:name="BS_Chapter_'+(index+1)+'"/>'+
        textRun(chapter.title)+'<w:bookmarkEnd w:id="'+(index+1)+'"/>','Heading1'),
      paragraphs(chapter.content as Node,links,numbering)
    ])
  ].join('');
  const word='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'+
    ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>'+
    body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/>'+
    '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>'+
    '</w:sectPr></w:body></w:document>';
  const styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
    '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
    '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:b/><w:sz w:val="44"/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:rPr><w:b/><w:sz w:val="32"/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:rPr><w:b/><w:sz w:val="26"/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:rPr><w:b/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="PartHeading"><w:name w:val="part heading"/><w:rPr><w:b/><w:sz w:val="38"/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="TocTitle"><w:name w:val="contents title"/><w:rPr><w:b/><w:sz w:val="32"/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="TocPart"><w:name w:val="contents part"/><w:rPr><w:b/></w:rPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="TocChapter"><w:name w:val="contents chapter"/><w:pPr><w:ind w:left="360"/></w:pPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="TocUnassigned"><w:name w:val="contents unassigned chapter"/></w:style>'+
    Object.values(EDITORIAL_PARAGRAPH_STYLES).map(s=>'<w:style w:type="paragraph" w:styleId="'+s.wordId+'"><w:name w:val="'+s.wordName+'"/><w:pPr><w:spacing w:after="'+(s.gap*20)+'"/>'+(s.wordId==='BookStudioEquation'?'<w:jc w:val="center"/>':'')+'</w:pPr><w:rPr><w:color w:val="'+s.color+'"/><w:sz w:val="'+(s.pt*2)+'"/><w:szCs w:val="'+(s.pt*2)+'"/></w:rPr></w:style>').join('')+
    '<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="quote"/><w:pPr><w:ind w:left="360"/></w:pPr></w:style>'+
    '<w:style w:type="paragraph" w:styleId="Code"><w:name w:val="code"/><w:rPr><w:rFonts w:ascii="Courier New"/></w:rPr></w:style>'+
    '</w:styles>';
  const types='<?xml version="1.0" encoding="UTF-8"?>'+
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'+
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'+
    '<Default Extension="xml" ContentType="application/xml"/>'+
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'+
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'+
    (numbering.hasLists?'<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>':'')+
    (notes.length?'<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>':'')+
    '</Types>';
  const rootRels='<?xml version="1.0" encoding="UTF-8"?>'+
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'+
    '</Relationships>';
  const hyperlinkRels=[...links.entries()].map(([href,id])=>
    '<Relationship Id="'+id+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink"'+
    ' Target="'+escapeXml(href)+'" TargetMode="External"/>').join('');
  const wordRels='<?xml version="1.0" encoding="UTF-8"?>'+
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>'+
    hyperlinkRels+(numbering.hasLists?'<Relationship Id="rIdNumbering" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>':'')+(notes.length?'<Relationship Id="rIdFootnotes" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/>':'')+'</Relationships>'; 
  const footnotes='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
    '<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
    '<w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:footnote>'+
    '<w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>'+
    notes.map(note=>'<w:footnote w:id="'+note.number+'"><w:p><w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteRef/></w:r>'+textRun(' '+note.body)+'</w:p></w:footnote>').join('')+'</w:footnotes>';
  return zipSync({
    '[Content_Types].xml':strToU8(types),
    '_rels/.rels':strToU8(rootRels),
    'word/document.xml':strToU8(word),
    'word/_rels/document.xml.rels':strToU8(wordRels),
    'word/styles.xml':strToU8(styles),
    ...(numbering.hasLists?{'word/numbering.xml':strToU8(numbering.xml())}:{}),
    ...(notes.length?{'word/footnotes.xml':strToU8(footnotes)}:{})
  },{level:6});
}

const mdEscapeChars=new Set(['\\','\x60','*','_','[',']','<','>']);
const escapeMd=(value:string)=>[...value].map(ch=>mdEscapeChars.has(ch)?'\\'+ch:ch).join('');
function markdownInline(node:Node):string {
  if(node.type==='editorialNote')return '<sup>['+node.noteNumber+']</sup>';
  if(node.type==='hardBreak')return '  \n';
  if(node.type==='text'){
    const science=scientificStyle(node.marks);
    if(science.color||science.highlight||science.script||science.fontSize!==null||science.fontFamily!==null)return htmlInline(node);
    let result=escapeMd(node.text??'');
    const marks=new Set((node.marks??[]).map(mark=>mark.type));
    const href=node.marks?.find(mark=>mark.type==='link')?.attrs?.href;
    if(marks.has('code'))result='\x60'+(node.text??'').replace(/\x60/g,'\\\x60')+'\x60';
    if(marks.has('bold'))result='**'+result+'**';
    if(marks.has('italic'))result='*'+result+'*';
    if(marks.has('strike'))result='~~'+result+'~~';
    if(marks.has('underline'))result='<u>'+result+'</u>';
    if(href&&safeExternalHref(href))result='['+result+']('+href.replace(/\)/g,'%29')+')';
    return result;
  }
  return (node.content??[]).map(markdownInline).join('');
}
function htmlInline(node:Node):string {
  if(node.type==='editorialNote')return '<sup>['+node.noteNumber+']</sup>';
  if(node.type==='hardBreak')return '<br />';
  if(node.type!=='text')return (node.content??[]).map(htmlInline).join('');
  let value=escapeXml(node.text??'').replace(/\r\n|\r|\n/g,'<br />');
  const flags=new Set((node.marks??[]).map(m=>m.type));
  for(const [mark,tag] of [['code','code'],['bold','strong'],['italic','em'],['strike','s'],['underline','u']])
    if(flags.has(mark))value='<'+tag+'>'+value+'</'+tag+'>';
  const science=scientificStyle(node.marks);
  if(science.script){const tag=science.script==='superscript'?'sup':'sub';value='<'+tag+'>'+value+'</'+tag+'>';}
  const styles=[science.color?'color:#'+science.color:null,science.highlight?'background-color:#'+science.highlight.hex:null,science.fontSize!==null?'font-size:'+science.fontSize+'pt':null,science.fontFamily?'font-family:'+EDITORIAL_FONT_FAMILIES[science.fontFamily]:null].filter(Boolean);
  if(styles.length)value='<span style="'+styles.join(';')+'">'+value+'</span>';
  const href=node.marks?.find(m=>m.type==='link')?.attrs?.href;
  if(href&&safeExternalHref(href))value='<a href="'+escapeXml(href)+'">'+value+'</a>';
  return value;
}
function markdownTable(node:Node):string {
  const grid=planTableGrid(node);
  return '<table>\n<tbody>\n'+Array.from({length:grid.rows},(_,r)=>{
    const anchors=grid.anchors.filter(a=>a.row===r);
    return '<tr>'+anchors.map((a,index)=>{
      const cell=node.content![r].content![index],tag=a.header?'th':'td';
      const attrs=(a.rowSpan>1?' rowspan="'+a.rowSpan+'"':'')+(a.colSpan>1?' colspan="'+a.colSpan+'"':'');
      return '<'+tag+attrs+'>'+(cell.content??[]).map(p=>'<p>'+htmlInline(p)+'</p>').join('')+'</'+tag+'>';
    }).join('')+'</tr>';
  }).join('\n')+'\n</tbody>\n</table>';
}
function styledMarkdownBlock(node:Node):string|null {
  const p=effectiveParagraphLayout(node.attrs);
  const role=editorialParagraphStyle(node.attrs),preset=role?EDITORIAL_PARAGRAPH_STYLES[role]:null;
  const styles=[preset?'font-size:'+preset.pt+'pt':null,preset?'color:#'+preset.color:null,preset?'margin-bottom:'+preset.gap+'pt':null,p.textAlign?'text-align:'+p.textAlign:null,p.firstLineIndent!==null?'text-indent:'+p.firstLineIndent+'pt':null,p.lineSpacing!==null?'line-height:'+p.lineSpacing:null].filter(Boolean);
  if(!styles.length)return null;
  const tag=node.type==='heading'?'h'+Math.min(6,Math.max(1,Number(node.attrs?.level??1))):'p';
  return '<'+tag+(role?' data-editorial-paragraph-style="'+role+'"':'')+' style="'+styles.join(';')+'">'+htmlInline(node)+'</'+tag+'>';
}
function markdownList(node:Node,indent='',depth=0):string{
 if(depth>MAX_NATIVE_LIST_DEPTH)throw Error('EXPORT_LIST_DEPTH_UNSUPPORTED');
 return (node.content??[]).map((item,i)=>{
  const marker=node.type==='orderedList'?(orderedListStart(node.attrs?.start)+i)+'. ':'- ';
  const continuation=indent+' '.repeat(marker.length);
  if(item.type!=='listItem'||item.content?.[0]?.type!=='paragraph')throw Error('EXPORT_LIST_STRUCTURE_UNSUPPORTED');
  return item.content.map((child,index)=>{
   if(isList(child))return markdownList(child,continuation,depth+1);
   if(child.type!=='paragraph')throw Error('EXPORT_LIST_STRUCTURE_UNSUPPORTED');
   const text=markdownInline(child).replace(/\n/g,'\n'+continuation);
   return (index===0?indent+marker:continuation)+text;
  }).join('\n');
 }).join('\n');
}
function markdownBlocks(node:Node):string[] {
  if(node.type==='paragraph'||node.type==='heading'){
    const styled=styledMarkdownBlock(node);if(styled!==null)return [styled];
  }
  if(node.type==='table')return [markdownTable(node)];
  if(node.type==='paragraph')return [markdownInline(node)];
  if(node.type==='heading')return ['#'.repeat(Math.min(6,Math.max(1,Number(node.attrs?.level??1))))+' '+markdownInline(node)];
  if(node.type==='blockquote')return ['> '+markdownInline(node)];
  if(node.type==='codeBlock')return ['\x60\x60\x60\n'+(node.content??[]).map(n=>n.text??'').join('')+'\n\x60\x60\x60'];
  if(isList(node))return [markdownList(node)];
  if(node.type==='pageBreak')return ['<div style="break-after:page;page-break-after:always"></div>'];
  if(node.type==='horizontalRule')return ['---'];
  return (node.content??[]).flatMap(markdownBlocks);
}
export function renderMarkdown(title:string,chapters:ExportChapter[]):string {
  const structured=chapters.some(c=>c.partTitle);
  // Keep the contents list contiguous: blank lines between nested items turn
  // the indented chapters into detached lists in several Markdown readers.
  const contents=structured?['## Table des matières\n\n'+chapters.flatMap(chapter=>[
    ...(chapter.partTitle?['- **'+escapeMd(chapter.partTitle)+'**']:[]),
    (chapter.withinPart?'  - ':'- ')+escapeMd(chapter.title)
  ]).join('\n')]:[];
  const groups=chapters.map((chapter,index)=>{assertValidDocument(chapter.content,true);return {chapter,index,entries:tableInventory(chapter.content).entries};}).filter(g=>g.entries.length);
  const tableIndex=groups.length?['## Liste des tableaux',...groups.flatMap(g=>['<p><strong>Chapitre '+(g.index+1)+' — '+escapeXml(g.chapter.title)+'</strong></p>',...g.entries.map(e=>'<p>'+e.number+' — '+escapeXml(e.description)+'</p>')])]:[];
  let nextNote=1;
  return ['# '+escapeMd(title),...contents,...tableIndex,...chapters.flatMap(chapter=>{
    assertValidDocument(chapter.content,true);
    const p=numberEditorialNotes(chapter.content,nextNote);nextNote=p.next;
    return [...(chapter.partTitle?['## '+escapeMd(chapter.partTitle)]:[]),
      (structured&&chapter.withinPart?'### ':'## ')+escapeMd(chapter.title),
      ...markdownBlocks(numberEquations(numberTableCaptions(p.document)) as Node),
      ...(p.notes.length?['**Notes**',...p.notes.map(note=>'<p>['+note.number+'] '+escapeXml(note.body)+'</p>')]:[])];
  })].join('\n\n')+'\n';
}
