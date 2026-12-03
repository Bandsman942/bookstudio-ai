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
 tableCaption:{wordId:'BookStudioTableCaption',wordName:'BookStudio Table Caption',pt:10,color:'596C73',gap:8},
 equation:{wordId:'BookStudioEquation',wordName:'BookStudio Equation',pt:12,color:'20252D',gap:12}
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

export const TABLE_INDEX_DESCRIPTION_LIMIT=160;
export type TableIndexEntry={number:number;description:string;shortened:boolean};
export type TableInventory={tables:number;captioned:number;unlabeled:number;emptyCaptions:number;orphanCaptions:number;entries:TableIndexEntry[]};
/** Read-only inventory. Notes and formatting are not duplicated in the index.
 * Empty attached descriptions are flagged and excluded; uncaptioned counts
 * tables without an adjacent numbered caption, not manual legends. */
export function tableInventory(document:unknown):TableInventory{
 const children=(document as CaptionNode)?.content??[];
 const result:TableInventory={tables:0,captioned:0,unlabeled:0,emptyCaptions:0,orphanCaptions:0,entries:[]};
 const numbers=tableCaptionNumbers(document);
 for(const [i,node] of children.entries()){
  if(node.type==='table')result.tables++;
  if(!numbers.has(i))continue;
  const number=numbers.get(i);
  if(number==null){result.orphanCaptions++;continue;}
  const text=(node.content??[]).map(n=>n.type==='text'&&typeof n.text==='string'?n.text:n.type==='hardBreak'?' ':'').join('').replace(/\s+/gu,' ').trim();
  if(!text){result.emptyCaptions++;continue;}
  const chars=Array.from(text),shortened=chars.length>TABLE_INDEX_DESCRIPTION_LIMIT;
  result.entries.push({number,description:shortened?chars.slice(0,TABLE_INDEX_DESCRIPTION_LIMIT-1).join('')+'…':text,shortened});
  result.captioned++;
 }
 result.unlabeled=result.tables-result.captioned-result.emptyCaptions;
 return result;
}

/** Equation role has a centered default, not a stored alignment override. */
export function effectiveParagraphLayout(attrs:unknown):ParagraphLayout{
 const layout=paragraphLayout(attrs);
 return editorialParagraphStyle(attrs)==='equation'&&layout.textAlign===null?{...layout,textAlign:'center'}:layout;
}
/** Linear, authored Unicode equations. Count only nonempty root equations;
 * notes and whitespace alone are not expressions. No evaluation or parsing. */
export function equationNumbers(document:unknown):Map<number,number>{
 const numbers=new Map<number,number>();
 for(const [i,node] of ((document as CaptionNode)?.content??[]).entries()){
  if(node.type==='paragraph'&&editorialParagraphStyle(node.attrs)==='equation'&&
     (node.content??[]).some(n=>n.type==='text'&&typeof n.text==='string'&&n.text.trim()))numbers.set(i,numbers.size+1);
 }
 return numbers;
}
export function equationSuffix(number:number){return ' ('+number+')';}
/** Export-only projection, never a new stored revision. */
export function numberEquations(document:unknown):CaptionNode{
 const doc=document as CaptionNode,numbers=equationNumbers(doc);
 return {...doc,content:(doc.content??[]).map((node,i)=>{
  const number=numbers.get(i);
  return number===undefined?node:{...node,content:[...(node.content??[]),{type:'text',text:equationSuffix(number)}]};
 })};
}
