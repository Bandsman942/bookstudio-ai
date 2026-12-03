import {editorialNote,editorialNoteLocation,MAX_EDITORIAL_NOTES} from './editorial-notes.ts';
export * from './editorial-notes.ts';
import {SCIENTIFIC_MARKS,scientificStyle,editorialFontLocation,type ScientificMarkName} from './scientific-marks.ts';
export * from './scientific-marks.ts';
import {paragraphLayout,editorialParagraphStyle,tableInventory,equationNumbers} from './paragraph-layout.ts';
export * from './paragraph-layout.ts';
import {planTableGrid} from './table-contract.ts';
export {planTableGrid, TABLE_LIMITS, tableColumnWidths} from './table-contract.ts';
export type {TableGrid,TableAnchor} from './table-contract.ts';
/** Core editorial invariants, safe for the browser. */
export type WorkspaceRole = 'OWNER' | 'EDITOR' | 'REVIEWER' | 'VIEWER';
export type BookStatus = 'DRAFT' | 'WRITING' | 'REVIEW' | 'APPROVED' | 'PRODUCTION' | 'PUBLISHED' | 'ARCHIVED';
export const MAX_CHAPTER_BYTES = 2 * 1024 * 1024;
export const MAX_BOOK_TITLE = 180;
const rights: Record<WorkspaceRole, readonly string[]> = {
  OWNER: ['book:read', 'book:write', 'chapter:read', 'chapter:write', 'version:create', 'team:manage'],
  EDITOR: ['book:read', 'book:write', 'chapter:read', 'chapter:write', 'version:create'],
  REVIEWER: ['book:read', 'chapter:read', 'comment:write'],
  VIEWER: ['book:read', 'chapter:read'],
};
export function may(role: WorkspaceRole | null | undefined, action: string): boolean {
  return role != null && (rights[role]?.includes(action) ?? false);
}
export function normalizeTitle(value: unknown): string {
  if (typeof value !== 'string') throw new Error('TITLE_REQUIRED');
  const title = value.trim().replace(/\s+/g, ' ');
  if (title.length < 2 || title.length > MAX_BOOK_TITLE) throw new Error('TITLE_INVALID');
  return title;
}
/** Only explicit web/mail addresses are valid in editorial documents. */
export function safeExternalHref(value:unknown):string|null {
  if(typeof value!=='string'||value.length<4||value.length>2048||/[\x00-\x1F\x7F]/.test(value) || /%0[ad]/i.test(value))return null;
  try{
    const url=new URL(value);
    if(!['http:','https:','mailto:'].includes(url.protocol))return null;
    if(url.protocol==='mailto:'){
      if(!url.pathname.includes('@')||url.pathname.startsWith('@'))return null;
    }else if(!url.hostname||url.username||url.password)return null;
    return value;
  }catch{return null;}
}

export function assertValidDocument(value: unknown, allowTables=true): asserts value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Error('DOCUMENT_INVALID');
  const doc = value as Record<string, unknown>;
  if (doc.type !== 'doc' || !Array.isArray(doc.content)) throw new Error('DOCUMENT_INVALID');
  const json = JSON.stringify(value);
  if (new TextEncoder().encode(json).length > MAX_CHAPTER_BYTES) throw new Error('DOCUMENT_TOO_LARGE');
  let nodes = 0, tableSlots = 0, noteCount=0,pageBreakCount=0;
  function visit(n: unknown, depth: number, parent?:string, insideCell=false, ancestors:readonly string[]=[]) {
    if (depth > 25 || ++nodes > 20000) throw new Error('DOCUMENT_TOO_COMPLEX');
    if (typeof n !== 'object' || n === null || Array.isArray(n)) throw new Error('DOCUMENT_INVALID');
    const item = n as Record<string, unknown>;
    const allowed = new Set(['doc','paragraph','text','heading','bulletList','orderedList','listItem','blockquote','codeBlock','hardBreak','horizontalRule','editorialNote','pageBreak']);
    if(allowTables)for(const type of ['table','tableRow','tableCell','tableHeader'])allowed.add(type);
    if (typeof item.type !== 'string' || !allowed.has(item.type)) throw new Error('DOCUMENT_UNSUPPORTED_NODE');
    if(item.type==='pageBreak'){
      if(parent!=='doc'||depth!==1||Object.keys(item).some(k=>k!=='type')||++pageBreakCount>200)throw new Error('DOCUMENT_PAGE_BREAK_INVALID');
    }
    if(item.type==='editorialNote'){
      if(!editorialNoteLocation(ancestors)||item.content!==undefined||item.text!==undefined||item.marks!==undefined||
         Object.keys(item).some(k=>!['type','attrs'].includes(k)))throw new Error('DOCUMENT_NOTE_INVALID');
      editorialNote(item.attrs);
      if(++noteCount>MAX_EDITORIAL_NOTES)throw new Error('DOCUMENT_NOTE_LIMIT');
    }
    const role=editorialParagraphStyle(item.attrs);
    if(role!==null&&(item.type!=='paragraph'||depth!==1||parent!=='doc'))throw Error('DOCUMENT_TYPOGRAPHY_INVALID');
    const layout=paragraphLayout(item.attrs);
    if(Object.values(layout).some(v=>v!==null)&&
       (parent!=='doc'||!['paragraph','heading'].includes(item.type)))throw new Error('DOCUMENT_TYPOGRAPHY_INVALID');
    if(item.type==='table'){
      if(parent!=='doc')throw new Error('DOCUMENT_TABLE_INVALID');
      const grid=planTableGrid(item);
      tableSlots+=grid.rows*grid.columns;
      if(tableSlots>4000)throw new Error('DOCUMENT_TABLE_TOO_LARGE');
    }
    if(item.type==='tableRow'&&parent!=='table')throw new Error('DOCUMENT_TABLE_INVALID');
    if((item.type==='tableCell'||item.type==='tableHeader')&&parent!=='tableRow')throw new Error('DOCUMENT_TABLE_INVALID');
    if(insideCell&&!['paragraph','text','hardBreak','editorialNote'].includes(item.type))throw new Error('DOCUMENT_TABLE_INVALID');
    if(insideCell&&parent==='paragraph'&&!['text','hardBreak','editorialNote'].includes(item.type))throw new Error('DOCUMENT_TABLE_INVALID');
    if(insideCell&&item.type==='paragraph'&&parent!=='tableCell'&&parent!=='tableHeader')throw new Error('DOCUMENT_TABLE_INVALID');
    if(insideCell&&(item.type==='text'||item.type==='hardBreak')&&item.content!==undefined)throw new Error('DOCUMENT_TABLE_INVALID');
    if(['table','tableRow','tableCell','tableHeader'].includes(item.type)&&item.marks!==undefined)throw new Error('DOCUMENT_TABLE_INVALID');
    if (item.text !== undefined && (item.type !== 'text' || typeof item.text !== 'string')) throw new Error('DOCUMENT_INVALID');
    if (item.content !== undefined) {
      if (!Array.isArray(item.content)) throw new Error('DOCUMENT_INVALID');
      for (const c of item.content) visit(c, depth+1,item.type,insideCell||item.type==='tableCell'||item.type==='tableHeader',[...ancestors,item.type]);
    }
    if (item.marks !== undefined) {
      if (!Array.isArray(item.marks)) throw new Error('DOCUMENT_INVALID');
      for (const mark of item.marks) {
        if (!mark || typeof mark !== 'object' || !['bold','italic','code','strike','underline','link',...SCIENTIFIC_MARKS].includes((mark as {type?:string}).type ?? '')) throw new Error('DOCUMENT_UNSUPPORTED_MARK');
        const itemMark=mark as {type:string;attrs?:Record<string,unknown>};
        if(SCIENTIFIC_MARKS.includes(itemMark.type as ScientificMarkName)&&(item.type!=='text'||!['paragraph','heading'].includes(parent??'')))throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
        // Exact supported inline paths; a malformed nested structure is not a root block.
        if((itemMark.type==='editorialFontSize'||itemMark.type==='editorialFontFamily')&&!editorialFontLocation(ancestors))throw new Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
        if(itemMark.type==='link'){
          const attrs=itemMark.attrs;
          if(!attrs||typeof attrs!=='object'||Array.isArray(attrs)||safeExternalHref(attrs.href)===null ||
            Object.keys(attrs).some(key=>!['href','target','rel','class','title'].includes(key)))
            throw new Error('DOCUMENT_UNSAFE_LINK');
        }
      }
      scientificStyle(item.marks as Array<{type:string;attrs?:Record<string,unknown>}>);
    }
    if (item.attrs !== undefined && (typeof item.attrs !== 'object' || item.attrs === null || Array.isArray(item.attrs))) throw new Error('DOCUMENT_INVALID');
  }
  visit(value, 0);
}
export function plainText(document: unknown): string {
  assertValidDocument(document);
  const parts: string[] = [];
  function traverse(n: any) {
    if (n.type === 'text' && typeof n.text === 'string') parts.push(n.text);
    else if (n.type === 'hardBreak') parts.push('\n');
    else {
      if (Array.isArray(n.content)) for (const child of n.content) traverse(child);
      if (['paragraph','heading','blockquote','codeBlock','listItem'].includes(n.type)) parts.push('\n');
    }
  }
  traverse(document);
  return parts.join('').trim();
}
export function decideSave(baseRevision: number, currentRevision: number): number {
  if (!Number.isSafeInteger(baseRevision) || baseRevision < 0 || !Number.isSafeInteger(currentRevision) || currentRevision < 0) throw new Error('REVISION_INVALID');
  if (baseRevision !== currentRevision) throw new Error('REVISION_CONFLICT');
  return currentRevision + 1;
}
export function transitionAllowed(from: BookStatus, to: BookStatus): boolean {
  const transitions: Record<BookStatus, BookStatus[]> = {
    DRAFT: ['WRITING','ARCHIVED'], WRITING: ['REVIEW','ARCHIVED'],
    REVIEW: ['WRITING','APPROVED','ARCHIVED'], APPROVED: ['REVIEW','PRODUCTION','ARCHIVED'],
    PRODUCTION: ['REVIEW','PUBLISHED','ARCHIVED'], PUBLISHED: ['ARCHIVED'], ARCHIVED: ['DRAFT','WRITING'],
  };
  return transitions[from]?.includes(to) ?? false;
}
export const emptyDocument = (): {type:'doc',content:[{type:'paragraph'}]} => ({type:'doc',content:[{type:'paragraph'}]});

/** Read-only structural checks, not print readiness or scientific review. */
export const PREFLIGHT_WARNING_CODES=['EMPTY_CHAPTER','TABLE_WITHOUT_CAPTION','EMPTY_TABLE_CAPTION','ORPHAN_TABLE_CAPTION','EMPTY_EQUATION'] as const;
export type PreflightWarningCode=typeof PREFLIGHT_WARNING_CODES[number];
export type PreflightWarning={code:PreflightWarningCode;count:number};
export type PreflightReport={scope:'editorial-structure';chapterCount:number;affectedChapters:number;warningCount:number;totals:Record<PreflightWarningCode,number>;chapters:{number:number;title:string;warnings:PreflightWarning[]}[]};
export function editorialPreflight(chapters:readonly {title:string;content:unknown}[]):PreflightReport{
 const totals:Record<PreflightWarningCode,number>={EMPTY_CHAPTER:0,TABLE_WITHOUT_CAPTION:0,EMPTY_TABLE_CAPTION:0,ORPHAN_TABLE_CAPTION:0,EMPTY_EQUATION:0};
 const report:PreflightReport={scope:'editorial-structure',chapterCount:chapters.length,affectedChapters:0,warningCount:0,totals,chapters:[]};
 for(const [i,chapter] of chapters.entries()){
  // plainText validates the document before any derived projection.
  const body=plainText(chapter.content),tables=tableInventory(chapter.content);
  const roots=(chapter.content as {content:{type?:string;attrs?:unknown}[]}).content;
  const eq=roots.filter(n=>n.type==='paragraph'&&editorialParagraphStyle(n.attrs)==='equation').length;
  const counts:Record<PreflightWarningCode,number>={EMPTY_CHAPTER:body?0:1,TABLE_WITHOUT_CAPTION:tables.unlabeled,EMPTY_TABLE_CAPTION:tables.emptyCaptions,ORPHAN_TABLE_CAPTION:tables.orphanCaptions,EMPTY_EQUATION:eq-equationNumbers(chapter.content).size};
  const warnings:PreflightWarning[]=[];
  for(const code of PREFLIGHT_WARNING_CODES){const count=counts[code];if(count){totals[code]+=count;report.warningCount+=count;warnings.push({code,count});}}
  if(warnings.length){report.affectedChapters++;report.chapters.push({number:i+1,title:chapter.title,warnings});}
 }
 return report;
}

export * from './editorial-media.ts';
