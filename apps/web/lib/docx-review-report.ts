import type {StructuredBlock,TextBlock} from './docx-reviewed-structure.ts';
export const DOCX_REPORT_LOCATION_LIMIT=16;
export type DocxLocation={part:'package'|'document'|'styles'|'numbering'|'relationships'|'footnotes';block?:number;row?:number;cell?:number;paragraph?:number};
export type DocxDiagnostic={code:string;emissions:number;locations:DocxLocation[];locationSamplesLimited:boolean};
/** Counts diagnostic emissions, not affected characters, elements or pages. */
export class DocxWarningLog extends Set<string>{
 private location:DocxLocation={part:'package'};
 private diagnostics=new Map<string,DocxDiagnostic>();
 override add(code:string):this{
  if(!/^[A-Z][A-Z0-9_]{0,63}$/.test(code))throw Error('DOCX_REPORT_INVALID');
  let item=this.diagnostics.get(code);
  if(!item){
   if(this.diagnostics.size>=64)throw Error('DOCX_REPORT_LIMIT');
   item={code,emissions:0,locations:[],locationSamplesLimited:false};this.diagnostics.set(code,item);
  }
  item.emissions++;
  if(!item.locations.some(p=>JSON.stringify(p)===JSON.stringify(this.location))){
   if(item.locations.length<DOCX_REPORT_LOCATION_LIMIT)item.locations.push({...this.location});
   else item.locationSamplesLimited=true;
  }
  return super.add(code);
 }
 scope<T>(location:Partial<DocxLocation>,fn:()=>T):T{
  const previous=this.location;this.location={...previous,...location};
  try{return fn();}finally{this.location=previous;}
 }
 snapshot():DocxDiagnostic[]{return [...this.diagnostics.values()].sort((a,b)=>a.code<b.code?-1:a.code>b.code?1:0).map(d=>({...d,locations:d.locations.map(l=>({...l}))}));}
}
export function withDocxLocation<T>(warnings:Set<string>,location:Partial<DocxLocation>,fn:()=>T):T{
 return warnings instanceof DocxWarningLog?warnings.scope(location,fn):fn();
}
export function docxInventory(blocks:readonly StructuredBlock[]){
 const inventory={rootBlocks:blocks.length,paragraphBlocks:0,headingBlocks:0,headings:{h1:0,h2:0,h3:0},tables:0,rows:0,cells:0,cellParagraphBlocks:0,tableSlots:0,listItems:0,listContinuations:0,linkRanges:0,noteReferences:0,formatSpans:0,textCharacters:0,noteBodyCharacters:0};
 function text(block:TextBlock,inCell=false){
  if(inCell)inventory.cellParagraphBlocks++;
  else if(block.kind==='heading'){inventory.headingBlocks++;inventory.headings[('h'+(block.headingLevel??2)) as 'h1'|'h2'|'h3']++;}
  else inventory.paragraphBlocks++;
  if(block.list){if(block.list.continuation)inventory.listContinuations++;else inventory.listItems++;}
  inventory.textCharacters+=block.text.length;inventory.linkRanges+=block.links?.length??0;
  inventory.noteReferences+=block.notes?.length??0;inventory.formatSpans+=block.spans?.length??0;
  inventory.noteBodyCharacters+=(block.notes??[]).reduce((n,p)=>n+p.body.length,0);
 }
 for(const block of blocks){
  if(block.kind!=='table'){text(block);continue;}
  inventory.tables++;inventory.rows+=block.rows.length;
  for(const row of block.rows)for(const cell of row){
   inventory.cells++;inventory.tableSlots+=cell.colspan*cell.rowspan;
   for(const p of cell.paragraphs)text(p,true);
  }
 }
 return inventory;
}
export type DocxReviewReport={
 schemaVersion:1;engine:'bookstudio-docx-preview';appVersion:string;
 status:'PREVIEW_REVIEW_REQUIRED';source:{byteLength:number;sha256:string|null;sha256Status:'COMPUTED'|'UNAVAILABLE'};
 inventory:ReturnType<typeof docxInventory>;diagnostics:DocxDiagnostic[];
 pages:null;chapters:null;verifiedFidelity:false;readyForPublication:false;
 scope:'LOCAL_PREVIEW_ONLY';securityValidation:'NOT_ASSESSED';
};
