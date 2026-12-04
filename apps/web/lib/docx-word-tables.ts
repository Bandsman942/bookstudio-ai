import {plainText} from '@bookstudio/domain';
import {tableBlockNode,type TextBlock,type TableBlock,type TableCell} from './docx-reviewed-structure.ts';
import {children,val,WORD_NS} from './docx-word-styles.ts';
import {withDocxLocation} from './docx-review-report.ts';
/** Represent rectangular merges; never flatten an invalid grid into plausible cells. */
export function wordTable(table:Element,paragraph:(p:Element,inCell:boolean)=>TextBlock[],warnings:Set<string>):TableBlock{
 const sourceRows=children(table,'tr');if(!sourceRows.length||sourceRows.length>100)throw Error('DOCX_TABLE_LIMIT');
 if(table.getElementsByTagNameNS(WORD_NS,'tbl').length)throw Error('DOCX_TABLE_UNSUPPORTED');
 const rows:TableCell[][]=[],active=new Map<number,{cell:TableCell;span:number}>();
 let cellCount=0;
 for(const [rowIndex,row] of sourceRows.entries()){
  const props=children(row,'trPr')[0];if(props&&children(props).some(p=>['gridBefore','gridAfter'].includes(p.localName)))throw Error('DOCX_TABLE_UNSUPPORTED');
  const header=props?children(props,'tblHeader')[0]:undefined;
  const isHeader=!!header&&!['0','false','off'].includes(header.getAttributeNS(WORD_NS,'val')??'');
  const cells:TableCell[]=[];let column=0;const continued=new Set<number>();
  for(const [cellIndex,tc] of children(row,'tc').entries()){
   if(++cellCount>1000)throw Error('DOCX_TABLE_LIMIT');
   const pr=children(tc,'tcPr')[0],spanRaw=pr?val(pr,'gridSpan'):null,span=spanRaw===null?1:Number(spanRaw);
   if(!Number.isInteger(span)||span<1||span>20||column+span>20)throw Error('DOCX_TABLE_LIMIT');
   if(pr&&children(pr,'hMerge').length)throw Error('DOCX_TABLE_UNSUPPORTED');
   const merges=pr?children(pr,'vMerge'):[],merge=merges[0],mode=merge?.getAttributeNS(WORD_NS,'val')??'continue';
   if(merges.length>1||merge&&!['continue','restart'].includes(mode))throw Error('DOCX_TABLE_UNSUPPORTED');
   const ps=children(tc,'p'),paragraphs=ps.flatMap((p,i)=>withDocxLocation(warnings,{row:rowIndex+1,cell:cellIndex+1,paragraph:i+1},()=>paragraph(p,true)));
   if(children(tc).some(c=>!['p','tcPr'].includes(c.localName)))throw Error('DOCX_TABLE_UNSUPPORTED');
   if(!paragraphs.length)paragraphs.push({kind:'paragraph',text:''});
   if(merge&&mode==='continue'){
    const old=active.get(column);
    if(!old||old.span!==span||paragraphs.some(p=>p.text||p.notes?.length))throw Error('DOCX_TABLE_UNSUPPORTED');
    old.cell.rowspan++;continued.add(column);
   }else{
    const cell:TableCell={colspan:span,rowspan:1,...(isHeader?{header:true}:{}),paragraphs};cells.push(cell);
    if(merge){active.set(column,{cell,span});continued.add(column);}else active.delete(column);
   }
   column+=span;
  }
  for(const key of active.keys())if(!continued.has(key))active.delete(key);
  rows.push(cells);
 }
 const block:TableBlock={kind:'table',text:'',rows};
 // Compute the canonical text before validating its transport checksum.
 const text=rows.flatMap(row=>row.flatMap(c=>c.paragraphs.map(p=>p.text))).join('\n').trim();
 block.text=text;
 try{const node=tableBlockNode(block);block.text=plainText({type:'doc',content:[node]});}catch{throw Error('DOCX_TABLE_UNSUPPORTED');}
 warnings.add('TABLE_APPEARANCE_REVIEW');return block;
}
