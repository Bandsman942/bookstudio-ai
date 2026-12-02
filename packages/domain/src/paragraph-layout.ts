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
 caption:{wordId:'BookStudioCaption',wordName:'BookStudio Caption',pt:10,color:'596C73',gap:8}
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
