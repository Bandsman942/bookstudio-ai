/** Named, deliberately bounded print-safe palettes. No arbitrary CSS in persisted marks. */
export const TEXT_COLORS={ink:'20252D',red:'9B2525',blue:'174C91',green:'17633C',purple:'6A377E'} as const;
export const HIGHLIGHT_COLORS={yellow:{hex:'FFF1A6',word:'yellow'},green:{hex:'C9F2D2',word:'green'},cyan:{hex:'C9EDF7',word:'cyan'},pink:{hex:'F9D5E5',word:'magenta'}} as const;
export const SCIENTIFIC_SYMBOLS=['α','β','γ','Δ','μ','Ω','±','×','÷','≤','≥','≠','°','→','∞'] as const;
export const EDITORIAL_FONT_SIZES=[8,9,10,11,12,14,16,18,20,22,24,26,28,32,36] as const;
export type EditorialFontSize=typeof EDITORIAL_FONT_SIZES[number];
export function isEditorialFontSize(value:unknown):value is EditorialFontSize{
 return typeof value==='number'&&(EDITORIAL_FONT_SIZES as readonly number[]).includes(value);
}
export const EDITORIAL_FONT_FAMILIES={plex:'IBM Plex Sans',noto:'Noto Sans'} as const;
export type EditorialFontFamily=keyof typeof EDITORIAL_FONT_FAMILIES;
export function isEditorialFontFamily(value:unknown):value is EditorialFontFamily{
 return typeof value==='string'&&Object.hasOwn(EDITORIAL_FONT_FAMILIES,value);
}
/** Exact root paragraph/heading or root-table cell paragraph path. */
export function editorialFontLocation(path:readonly string[]):boolean{
 return path[0]==='doc'&&(
  (path.length===2&&['paragraph','heading'].includes(path[1]))||
  (path.length===5&&path[1]==='table'&&path[2]==='tableRow'&&
   ['tableCell','tableHeader'].includes(path[3])&&path[4]==='paragraph'));
}
export type ScientificMarkName='editorialColor'|'editorialHighlight'|'superscript'|'subscript'|'editorialFontSize'|'editorialFontFamily';
export const SCIENTIFIC_MARKS=['editorialColor','editorialHighlight','superscript','subscript','editorialFontSize','editorialFontFamily'] as const;
type MarkLike={type?:string;attrs?:Record<string,unknown>};
export function scientificStyle(marks:readonly MarkLike[]|undefined){
 let color:string|null=null,highlight:{hex:string;word:string}|null=null,script:'superscript'|'subscript'|null=null;
 let fontSize:EditorialFontSize|null=null,fontFamily:EditorialFontFamily|null=null;
 const seen=new Set<string>();
 const hasCode=(marks??[]).some(mark=>mark.type==='code');
 for(const mark of marks??[]){
  const type=mark.type;
  if(!type||!SCIENTIFIC_MARKS.includes(type as ScientificMarkName))continue;
  if(hasCode)throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
  if(seen.has(type))throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
  seen.add(type);
  const attrs=mark.attrs;
  if(type==='editorialFontFamily'){
   if(!attrs||typeof attrs!=='object'||Array.isArray(attrs)||Object.keys(attrs).length!==1||!isEditorialFontFamily(attrs.family))throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
   fontFamily=attrs.family;
  }else if(type==='editorialFontSize'){
   if(!attrs||typeof attrs!=='object'||Array.isArray(attrs)||Object.keys(attrs).length!==1||!isEditorialFontSize(attrs.pt))throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
   fontSize=attrs.pt;
  }else if(type==='editorialColor'||type==='editorialHighlight'){
   if(!attrs||typeof attrs!=='object'||Array.isArray(attrs)||Object.keys(attrs).length!==1||typeof attrs.color!=='string')throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
   if(type==='editorialColor'){
    if(!Object.hasOwn(TEXT_COLORS,attrs.color))throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
    color=TEXT_COLORS[attrs.color as keyof typeof TEXT_COLORS];
   }else{
    if(!Object.hasOwn(HIGHLIGHT_COLORS,attrs.color))throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
    highlight=HIGHLIGHT_COLORS[attrs.color as keyof typeof HIGHLIGHT_COLORS];
   }
  }else{
   if(script||(attrs!==undefined&&(!attrs||typeof attrs!=='object'||Array.isArray(attrs)||Object.keys(attrs).length)))throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
   script=type as 'superscript'|'subscript';
  }
 }
 return {color,highlight,script,fontSize,fontFamily};
}
