/** Geometry contract for future ProseMirror tables. No persistence or editor activation. */
export const TABLE_LIMITS = { rows:100, columns:20, slots:1000, minColumnWidth:24, maxColumnWidth:2000 } as const;
type JsonNode = Record<string,unknown>;
export type TableAnchor = { row:number; column:number; rowSpan:number; colSpan:number; header:boolean; colwidth:number[]|null };
export type TableGrid = { rows:number; columns:number; anchors:TableAnchor[] };
const invalid = (): never => { throw new Error('DOCUMENT_TABLE_INVALID'); };
const tooLarge = (): never => { throw new Error('DOCUMENT_TABLE_TOO_LARGE'); };
function record(value:unknown):JsonNode {
  if(!value || typeof value!=='object' || Array.isArray(value)) return invalid();
  return value as JsonNode;
}
function children(value:JsonNode):unknown[] {
  return Array.isArray(value.content)?value.content:invalid();
}
function span(value:unknown,limit:number):number {
  if(value===undefined)return 1;
  if(typeof value!=='number'||!Number.isSafeInteger(value)||value<1)return invalid();
  if(value>limit)return tooLarge();
  return value;
}
/** Return deterministic zero-based cell anchors, rejecting ragged or overlapping
 * grids, invalid spans and widths. No mutation, no text extraction.
 * This does not replace the existing recursive document/mark/byte validator. */
export function planTableGrid(value:unknown):TableGrid {
  const table=record(value);
  if(table.type!=='table'||(table.attrs!==undefined&&Object.keys(record(table.attrs)).length))return invalid();
  const rows=children(table);
  if(!rows.length)return invalid();
  if(rows.length>TABLE_LIMITS.rows)return tooLarge();
  const occupied=Array.from({length:rows.length},()=>Array<boolean>(TABLE_LIMITS.columns).fill(false));
  const anchors:TableAnchor[]=[];
  let columns=0;
  for(let row=0;row<rows.length;row++){
    const rowNode=record(rows[row]);
    if(rowNode.type!=='tableRow'||(rowNode.attrs!==undefined&&Object.keys(record(rowNode.attrs)).length))return invalid();
    const cells=children(rowNode);
    if(cells.length>TABLE_LIMITS.columns)return tooLarge();
    let column=0;
    for(const raw of cells){
      const cell=record(raw);
      if(cell.type!=='tableCell'&&cell.type!=='tableHeader')return invalid();
      const blocks=children(cell);
      if(!blocks.length)return invalid();
      // Initial supported cell body is paragraphs; full document validation is a separate gate.
      for(const block of blocks){if(record(block).type!=='paragraph')return invalid();}
      const attrs=cell.attrs===undefined?{}:record(cell.attrs);
      if(Object.keys(attrs).some(key=>!['rowspan','colspan','colwidth'].includes(key)))return invalid();
      const rowSpan=span(attrs.rowspan,TABLE_LIMITS.rows),colSpan=span(attrs.colspan,TABLE_LIMITS.columns);
      if(row+rowSpan>rows.length)return invalid();
      while(column<TABLE_LIMITS.columns&&occupied[row][column])column++;
      if(column+colSpan>TABLE_LIMITS.columns)return tooLarge();
      const width=attrs.colwidth;
      let colwidth:number[]|null=null;
      if(width!==undefined&&width!==null){
        if(!Array.isArray(width)||width.length!==colSpan||width.some(w=>typeof w!=='number'||!Number.isSafeInteger(w)||(w!==0&&(w<TABLE_LIMITS.minColumnWidth||w>TABLE_LIMITS.maxColumnWidth))))return invalid();
        colwidth=width.slice() as number[];
      }
      for(let y=row;y<row+rowSpan;y++)for(let x=column;x<column+colSpan;x++){
        if(occupied[y][x])return invalid();
        occupied[y][x]=true;
      }
      anchors.push({row,column,rowSpan,colSpan,header:cell.type==='tableHeader',colwidth});
      column+=colSpan;
      columns=Math.max(columns,column);
      if(rows.length*columns>TABLE_LIMITS.slots)return tooLarge();
    }
  }
  if(!columns||occupied.some(row=>row.slice(0,columns).some(slot=>!slot)))return invalid();
  return {rows:rows.length,columns,anchors};
}

/** Scale declared column widths to the available page width; unspecified widths use median/default. */
export function tableColumnWidths(grid:TableGrid,available:number):number[]{
  if(!Number.isFinite(available)||available<=0)throw new Error('DOCUMENT_TABLE_INVALID');
  const weights=Array<number>(grid.columns).fill(0);
  for(const anchor of grid.anchors)for(let i=0;i<anchor.colSpan;i++)
    weights[anchor.column+i]=Math.max(weights[anchor.column+i],anchor.colwidth?.[i]??0);
  const defined=weights.filter(w=>w>0).sort((a,b)=>a-b);
  const fallback=defined.length?defined[Math.floor(defined.length/2)]:1;
  const filled=weights.map(w=>w||fallback),sum=filled.reduce((a,b)=>a+b,0);
  return filled.map(w=>available*w/sum);
}
