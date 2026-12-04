import {safeExternalHref} from '@bookstudio/domain';
import {children,val,WORD_NS,wordStyles,mergeWordProperties} from './docx-word-styles.ts';
import {wordNumbering} from './docx-word-numbering.ts';
import {wordTable} from './docx-word-tables.ts';
import {directDocxMarks,appendDocxSpan,sliceDocxSpans,MAX_DOCX_PREVIEW_SPANS,MAX_DOCX_SPANS_PER_BLOCK,type DocxSpan} from './docx-inline-formatting.ts';
import {directWordLayout} from './docx-paragraph-layout.ts';
import {isUnsupportedWordHeading} from './docx-heading-level.ts';
import {wordRunTypography,WORD_TYPOGRAPHY_PROPERTIES,type DocxTypography} from './docx-typography.ts';
import {withDocxLocation} from './docx-review-report.ts';
import {blockBudget,type StructuredBlock,type TextBlock,type ReviewedLink,type ReviewedNote} from './docx-reviewed-structure.ts';
const REL_NS='http://schemas.openxmlformats.org/package/2006/relationships';
const OFFICE_REL='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
export function readWordDocument(docs:Record<string,Document>,warnings:Set<string>,pieces:(s:string)=>string[]):StructuredBlock[]{
 const doc=docs['word/document.xml'],root=doc.documentElement;
 if(root.localName!=='document'||root.namespaceURI!==WORD_NS)throw Error('DOCX_NOT_WORD');
 const bodies=children(root,'body');if(bodies.length!==1)throw Error('DOCX_NOT_WORD');const body=bodies[0];
 const styles=withDocxLocation(warnings,{part:'styles'},()=>wordStyles(docs['word/styles.xml'],warnings)),number=withDocxLocation(warnings,{part:'numbering'},()=>wordNumbering(docs['word/numbering.xml'],warnings));
 const rels=new Map<string,string|null>(),relDoc=docs['word/_rels/document.xml.rels'];
 if(relDoc){
  if(relDoc.documentElement.localName!=='Relationships'||relDoc.documentElement.namespaceURI!==REL_NS)throw Error('DOCX_INVALID_XML');
  for(const rel of Array.from(relDoc.documentElement.children)){
   const id=rel.getAttribute('Id'),target=rel.getAttribute('Target');if(!id)continue;
   const href=rel.getAttribute('Type')===OFFICE_REL+'/hyperlink'&&rel.getAttribute('TargetMode')==='External'?safeExternalHref(target):null;
   rels.set(id,rels.has(id)?null:href);
  }
 }
 const notes=new Map<string,string|null>(),notesDoc=docs['word/footnotes.xml'];
 if(notesDoc){
  const nr=notesDoc.documentElement;if(nr.localName!=='footnotes'||nr.namespaceURI!==WORD_NS)throw Error('DOCX_INVALID_XML');
  if(children(nr,'footnote').length>2000)throw Error('DOCX_ARCHIVE_LIMIT');
  for(const foot of children(nr,'footnote')){
   const id=foot.getAttributeNS(WORD_NS,'id');if(!id||Number(id)<=0)continue;
   const ps=children(foot,'p');
   const value=ps.map(p=>Array.from(p.getElementsByTagNameNS(WORD_NS,'t')).map(t=>t.textContent??'').join('')).join(' ').trim();
   const complex=Array.from(foot.getElementsByTagNameNS(WORD_NS,'*')).some(n=>['tbl','drawing','object','footnoteReference','hyperlink'].includes(n.localName));
   if(complex||foot.getElementsByTagNameNS(WORD_NS,'rPr').length)withDocxLocation(warnings,{part:'footnotes'},()=>warnings.add('NOTE_FORMAT_REVIEW'));
   notes.set(id,notes.has(id)||!value||value.length>2000||/[\x00-\x1f\x7f]/.test(value)?null:value);
  }
 }
 function paragraph(p:Element,inCell=false):TextBlock[]{
  const pPr=children(p,'pPr')[0],style=val(pPr,'pStyle')??'',resolved=styles.paragraph(style),props=mergeWordProperties(styles.pDefault,resolved.p,pPr);
  const heading=resolved.heading;let kind:TextBlock['kind']=heading!==null||/^(heading|titre)[\s_-]*[1-9]/i.test(style)?'heading':'paragraph';
  if(props.some(p=>p.localName==='outlineLvl'))warnings.add('PARAGRAPH_LAYOUT_REVIEW');
  if(isUnsupportedWordHeading(style))warnings.add('HEADING_LEVEL_UNSUPPORTED');
  const layoutResult=directWordLayout(props.filter(p=>!['numPr','rPr','outlineLvl'].includes(p.localName)).map(p=>({name:p.localName,attrs:Object.fromEntries(Array.from(p.attributes).filter(a=>a.namespaceURI===WORD_NS).map(a=>[a.localName,a.value]))})));
  if(layoutResult.unsupported)warnings.add('PARAGRAPH_LAYOUT_REVIEW');
  let list=number(props);
  if(list&&(inCell||kind==='heading')){warnings.add('LIST_STRUCTURE_REVIEW');list=undefined;}
  if(inCell&&kind==='heading'){warnings.add('TABLE_STRUCTURE_REVIEW');kind='paragraph';}
  const spans:DocxSpan[]=[],links:ReviewedLink[]=[],noteRefs:ReviewedNote[]=[];let text='';
  function append(value:string,marks:DocxSpan['marks'],href?:string,format?:DocxTypography){
   const from=text.length;text+=value;appendDocxSpan(spans,from,text.length,marks,format);
   if(href&&value){const last=links.at(-1);if(last&&last.to===from&&last.href===href)last.to=text.length;else links.push({from,to:text.length,href});}
  }
  function walk(el:Element,marks:DocxSpan['marks']=[],href?:string,depth=0,format?:DocxTypography){
   if(depth>64)throw Error('DOCX_ARCHIVE_LIMIT');
   if(el.namespaceURI!==WORD_NS){warnings.add('UNSUPPORTED_CONTENT_REVIEW');return;}
   if(el.localName==='del'){warnings.add('TRACKED_CHANGES_PRESENT');return;}
   if(el.localName==='r'){
    const rPr=children(el,'rPr')[0],character=styles.character(val(rPr,'rStyle')??undefined);
    const properties=mergeWordProperties(styles.rDefault,resolved.r,character.r,rPr).filter(n=>n.localName!=='rStyle');
    const result=directDocxMarks(properties.filter(n=>!WORD_TYPOGRAPHY_PROPERTIES.includes(n.localName)).map(n=>({name:n.localName,value:n.getAttributeNS(WORD_NS,'val')})));
    const runFormat=wordRunTypography(properties,!list,warnings);
    if(result.unsupported)warnings.add('INLINE_FORMAT_REVIEW');
    for(const child of children(el))if(child.localName!=='rPr')walk(child,result.marks,href,depth+1,runFormat);return;
   }
   if(el.localName==='t'){append(el.textContent??'',marks,href,format);return;}
   if(el.localName==='tab'){append('\t',marks,href,format);return;}
   if(el.localName==='br'||el.localName==='cr'){append('\n',marks,href,format);if(el.getAttributeNS(WORD_NS,'type')==='page')warnings.add('PAGE_BREAK_REVIEW');return;}
   if(el.localName==='footnoteReference'){
    const id=el.getAttributeNS(WORD_NS,'id'),note=id?notes.get(id):null;
    if(note)noteRefs.push({at:text.length,body:note});else warnings.add('NOTE_STRUCTURE_REVIEW');return;
   }
   if(el.localName==='hyperlink'){
    const id=el.getAttributeNS(OFFICE_REL,'id'),safe=id?rels.get(id):null;
    if(!safe)warnings.add('LINK_REVIEW');
    for(const child of children(el))walk(child,marks,safe??undefined,depth+1);return;
   }
   if(['p','ins','smartTag'].includes(el.localName)){if(el.localName==='ins')warnings.add('TRACKED_CHANGES_PRESENT');for(const child of children(el))if(child.localName!=='pPr')walk(child,marks,href,depth+1);return;}
   if(['bookmarkStart','bookmarkEnd','footnoteRef','lastRenderedPageBreak','proofErr'].includes(el.localName))return;
   if(el.localName==='drawing'||el.localName==='pict'){warnings.add('DRAWINGS_NOT_RENDERED');return;}
   if(['fldChar','instrText','fldSimple'].includes(el.localName)){warnings.add('FIELDS_NOT_EVALUATED');if(el.localName==='fldSimple')for(const c of children(el))walk(c,marks,href,depth+1);return;}
   warnings.add('UNSUPPORTED_CONTENT_REVIEW');
  }
  walk(p);
  if(!text.trim()&&!noteRefs.length&&!inCell){if(list)warnings.add('LIST_STRUCTURE_REVIEW');return [];}
  const parts=pieces(text);if(!parts.length)parts.push('');if(parts.length>1)warnings.add('LONG_PARAGRAPH_SEGMENTED');
  if(list&&Object.keys(layoutResult.layout).length)warnings.add('LIST_LAYOUT_REVIEW');
  if(inCell&&Object.keys(layoutResult.layout).length)warnings.add('TABLE_APPEARANCE_REVIEW');
  let offset=0;
  return parts.map((part,index)=>{
   const from=offset,to=offset+part.length;offset=to;
   const sliced=sliceDocxSpans(spans,from,to);
   const ls=links.filter(l=>l.from<to&&l.to>from).map(l=>({...l,from:Math.max(from,l.from)-from,to:Math.min(to,l.to)-from}));
   const ns=noteRefs.filter(n=>n.at>=from&&(n.at<to||index===parts.length-1&&n.at===to)).map(n=>({...n,at:n.at-from}));
   if(sliced.length>MAX_DOCX_SPANS_PER_BLOCK||ls.length>128||ns.length>200)throw Error('DOCX_ARCHIVE_LIMIT');
   return {kind:kind==='heading'&&parts.length===1?'heading':'paragraph',text:part,style:style.slice(0,70),
    ...(heading!==null&&kind==='heading'&&parts.length===1?{headingLevel:heading}:{}),
    ...(!list&&!inCell&&Object.keys(layoutResult.layout).length?{layout:layoutResult.layout}:{}),
    ...(list?{list:{...list,...(index?{continuation:true as const}:{})}}:{}),...(sliced.length?{spans:sliced}:{}),...(ls.length?{links:ls}:{}),...(ns.length?{notes:ns}:{})};
  });
 }
 const blocks:StructuredBlock[]=[];let ranges=0,totalBlocks=0;let listDepth=-1;
 for(const [index,child] of Array.from(body.children).entries())withDocxLocation(warnings,{part:'document',block:index+1},()=>{
  let result:StructuredBlock[]=[];
  if(child.namespaceURI===WORD_NS&&child.localName==='p')result=paragraph(child);
  else if(child.namespaceURI===WORD_NS&&child.localName==='tbl')result=[wordTable(child,paragraph,warnings)];
  else if(child.localName!=='sectPr'){
   warnings.add('UNSUPPORTED_CONTENT_REVIEW');listDepth=-1;
   // Even omitted containers may advance numbering instances. Account for their
   // paragraphs so the next supported item never gets a fabricated ordinal.
   for(const p of Array.from(child.getElementsByTagNameNS(WORD_NS,'p'))){
    const pr=children(p,'pPr')[0],style=styles.paragraph(val(pr,'pStyle')??undefined);
    number(mergeWordProperties(styles.pDefault,style.p,pr));
   }
  }
  for(const block of result){
   if(block.list){const depth=block.list.depth??0;if(depth>listDepth+1){warnings.add('LIST_STRUCTURE_REVIEW');delete block.list;listDepth=-1;}else listDepth=depth;}
   else listDepth=-1;
   const budget=blockBudget(block);ranges+=budget.spans;totalBlocks+=budget.blocks;
   if(ranges>MAX_DOCX_PREVIEW_SPANS||totalBlocks>40000)throw Error('DOCX_ARCHIVE_LIMIT');
   blocks.push(block);
  }
 });
 if(!blocks.length)warnings.add('NO_SIMPLE_TEXT_FOUND');return blocks;
}
