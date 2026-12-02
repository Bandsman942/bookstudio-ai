/** Bounded publication paragraph controls. Null means the legacy default. */
export const PARAGRAPH_ALIGNMENTS=['left','center','right','justify'] as const;
export const PARAGRAPH_INDENTS=[0,12,24,36] as const;
export const PARAGRAPH_LINE_SPACING=[1,1.5,2] as const;
export type ParagraphAlignment=typeof PARAGRAPH_ALIGNMENTS[number];
export type ParagraphLayout={textAlign:ParagraphAlignment|null;firstLineIndent:number|null;lineSpacing:number|null};
export function paragraphLayout(attrs:unknown):ParagraphLayout {
 const a=(attrs&&typeof attrs==='object'&&!Array.isArray(attrs)?attrs:{}) as Record<string,unknown>;
 function pick<T>(key:string,allowed:readonly T[]):T|null{
  const value=a[key];if(value===undefined||value===null)return null;
  if(!allowed.includes(value as T))throw new Error('DOCUMENT_TYPOGRAPHY_INVALID');
  return value as T;
 }
 return {textAlign:pick('textAlign',PARAGRAPH_ALIGNMENTS),firstLineIndent:pick('firstLineIndent',PARAGRAPH_INDENTS),lineSpacing:pick('lineSpacing',PARAGRAPH_LINE_SPACING)};
}

/** Named editorial roles, separate from explicit layout and inline marks. */
export const EDITORIAL_PARAGRAPH_STYLES={
 abstract:{wordId:'BookStudioAbstract',wordName:'BookStudio Abstract',pt:10.5,color:'20252D',gap:12},
 caption:{wordId:'BookStudioCaption',wordName:'BookStudio Caption',pt:10,color:'596C73',gap:8},
 tableCaption:{wordId:'BookStudioTableCaption',wordName:'BookStudio Table Caption',pt:10,color:'596C73',gap:8}
} as const;
export type EditorialParagraphStyle=keyof typeof EDITORIAL_PARAGRAPH_STYLES;
export function isEditorialParagraphStyle(v:unknown):v is EditorialParagraphStyle{
 return typeof v==='string'&&Object.hasOwn(EDITORIAL_PARAGRAPH_STYLES,v);
}
export function editorialParagraphStyle(attrs:unknown):EditorialParagraphStyle|null{
 if(!attrs||typeof attrs!=='object'||Array.isArray(attrs))return null;
 const v=(attrs as Record<string,unknown>).editorialStyle;
 if(v===undefined||v===null)return null;
 if(!isEditorialParagraphStyle(v))throw Error('DOCUMENT_TYPOGRAPHY_INVALID');
 return v;
}

type CaptionNode={type?:string;attrs?:unknown;content?:CaptionNode[];[key:string]:unknown};
/** Association by immediate adjacency, ordinal counts all root tables.
 * Null indicates a deliberately preserved, unassociated caption. */
export function tableCaptionNumbers(document:unknown):Map<number,number|null>{
 const children=(document as CaptionNode)?.content??[];
 const numbers=new Map<number,number|null>();let ordinal=0;
 for(const [index,node] of children.entries()){
  if(node.type==='table')ordinal++;
  if(node.type==='paragraph'&&editorialParagraphStyle(node.attrs)==='tableCaption')
   numbers.set(index,children[index-1]?.type==='table'?ordinal:null);
 }
 return numbers;
}
export function tableCaptionPrefix(number:number){return String(number)+' — ';}
/** Render-only projection, applied after document validation and note numbering.
 * Never persist the generated prefix or change the original inline nodes. */
export function numberTableCaptions(document:unknown):CaptionNode{
 const doc=document as CaptionNode,numbers=tableCaptionNumbers(doc);
 return {...doc,content:(doc.content??[]).map((node,i)=>{
  const number=numbers.get(i);
  return number==null?node:{...node,content:[{type:'text',text:tableCaptionPrefix(number)},...(node.content??[])]};
 })};
}
