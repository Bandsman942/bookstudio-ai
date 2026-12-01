/** Inline editorial notes store authored text, not fabricated bibliography records.
 * No persisted number or ID: order is derived per chapter or book export.
 */
export const MAX_EDITORIAL_NOTES=200;
export const MAX_NOTE_TEXT=2000;
export type EditorialNote={kind:'note'|'citation';body:string};
export type NumberedEditorialNote=EditorialNote&{number:number};
type NoteNode={type?:string;attrs?:unknown;content?:NoteNode[];[key:string]:unknown};
export function editorialNote(attrs:unknown):EditorialNote{
 if(!attrs||typeof attrs!=='object'||Array.isArray(attrs))throw new Error('DOCUMENT_NOTE_INVALID');
 const a=attrs as Record<string,unknown>;
 if(Object.keys(a).length!==2||!['note','citation'].includes(String(a.kind))||
    typeof a.kind!=='string'||typeof a.body!=='string'||!a.body.trim()||
    a.body.length>MAX_NOTE_TEXT||/[\x00-\x1f\x7f]/.test(a.body))
   throw new Error('DOCUMENT_NOTE_INVALID');
 return {kind:a.kind as EditorialNote['kind'],body:a.body};
}
/** Pure export projection. Never write this derived numbering back to a revision.
 * Repeated/copied notes get distinct numbers by occurrence, so no ID collision. */
export function numberEditorialNotes(document:unknown,start=1){
 const notes:NumberedEditorialNote[]=[];
 function visit(node:NoteNode):NoteNode{
   if(node.type==='editorialNote'){
     const note={...editorialNote(node.attrs),number:start+notes.length};
     notes.push(note);return {...node,noteNumber:note.number};
   }
   return node.content?{...node,content:node.content.map(visit)}:{...node};
 }
 return {document:visit(document as NoteNode),notes,next:start+notes.length};
}
