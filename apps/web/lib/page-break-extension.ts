import {Node} from '@tiptap/core';
import {Plugin,TextSelection,type EditorState} from '@tiptap/pm/state';
import {assertValidDocument} from '@bookstudio/domain';

export function canInsertPageBreak(state:EditorState):boolean{
 const s=state.selection;
 return s instanceof TextSelection&&s.empty&&s.$from.depth===1&&['paragraph','heading'].includes(s.$from.parent.type.name);
}
export function pageBreakTransaction(state:EditorState){
 if(!canInsertPageBreak(state))throw Error('DOCUMENT_PAGE_BREAK_INVALID');
 const {$from,from}=state.selection;
 const block=$from.parent,after=$from.after(1);
 const breakNode=state.schema.nodes.pageBreak.create();
 const tr=state.tr;
 // Within a paragraph split at the caret, retaining text, marks and attributes.
 if(block.type.name==='paragraph'&&$from.parentOffset>0&&$from.parentOffset<block.content.size){
  tr.split(from);
  const pos=from+1;
  tr.insert(pos,breakNode);
  tr.setSelection(TextSelection.create(tr.doc,pos+breakNode.nodeSize+1));
 }else{
  // At the start of nonempty paragraph insert before; titles remain intact.
  const pos=block.type.name==='paragraph'&&$from.parentOffset===0&&block.content.size>0?$from.before(1):after;
  tr.insert(pos,breakNode);
  if(pos===tr.doc.content.size)tr.insert(pos+breakNode.nodeSize,state.schema.nodes.paragraph.create());
  let next=pos+breakNode.nodeSize;
  if(next===tr.doc.content.size)tr.insert(next,state.schema.nodes.paragraph.create());
  tr.setSelection(TextSelection.near(tr.doc.resolve(next),1));
 }
 assertValidDocument(tr.doc.toJSON());
 return tr.scrollIntoView();
}
export const PageBreak=Node.create({
 name:'pageBreak',group:'block',atom:true,selectable:true,draggable:false,
 parseHTML(){return [{tag:'div[data-editorial-page-break]'}]},
 renderHTML(){return ['div',{'data-editorial-page-break':'true','contenteditable':'false','aria-label':'Page break'}]},
 addKeyboardShortcuts(){return {'Mod-Enter':()=>{
  if(!this.editor.isEditable||!canInsertPageBreak(this.editor.state))return false;
  try{this.editor.view.dispatch(pageBreakTransaction(this.editor.state));return true;}catch{return false;}
 }}},
 addProseMirrorPlugins(){return [new Plugin({filterTransaction(tr){
  if(!tr.docChanged)return true;
  let present=false;tr.doc.descendants(n=>{if(n.type.name==='pageBreak')present=true;return !present;});
  if(!present)return true;
  try{assertValidDocument(tr.doc.toJSON());return true;}catch{return false;}
 }})]}
});
