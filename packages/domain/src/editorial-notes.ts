/** Inline editorial notes store authored text, not fabricated bibliography records.
 * No persisted number or ID: order is derived per chapter or book export.
 */
export const MAX_EDITORIAL_NOTES=200;
export const MAX_NOTE_TEXT=2000;
export type EditorialNote={kind:'note'|'citation';body:string};
export type NumberedEditorialNote=EditorialNote&{number:number};
type NoteNode={type?:string;attrs?:unknown;content?:NoteNode[];[key:string]:unknown};
/** Path from the document root to the inline container. Keep this contract
 * shared by server validation and the editor; code blocks and arbitrary
 * nested nodes are not valid annotation locations. */
export function editorialNoteLocation(path:readonly string[]):boolean{
 if(path[0]!=='doc')return false;
 if(path.length===2)return path[1]==='paragraph'||path[1]==='heading';
 if(path.at(-1)!=='paragraph')return false;
 if(path.length===5&&path[1]==='table'&&path[2]==='tableRow'&&
    (path[3]==='tableCell'||path[3]==='tableHeader'))return true;
 let parent='doc';
 for(const type of path.slice(1,-1)){
  if(type==='listItem'){
   if(parent!=='bulletList'&&parent!=='orderedList')return false;
  }else if(type==='bulletList'||type==='orderedList'||type==='blockquote'){
   if(parent!=='doc'&&parent!=='blockquote'&&parent!=='listItem')return false;
  }else return false;
  parent=type;
 }
 return parent==='blockquote'||parent==='listItem';
}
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
