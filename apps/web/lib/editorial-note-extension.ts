import {Extension,Node} from '@tiptap/core';
import {Plugin, type EditorState} from '@tiptap/pm/state';
import {Decoration,DecorationSet} from '@tiptap/pm/view';
import type {Node as PMNode} from '@tiptap/pm/model';
import {assertValidDocument,editorialNote,editorialNoteLocation,MAX_EDITORIAL_NOTES,type EditorialNote} from '@bookstudio/domain';

export function listEditorNotes(doc:PMNode){
 const notes:{pos:number;number:number;kind:EditorialNote['kind'];body:string}[]=[];
 doc.descendants((node,pos)=>{
  if(node.type.name==='editorialNote'){notes.push({...editorialNote(node.attrs),pos,number:notes.length+1});return false;}
  return true;
 });
 return notes;
}
export function canInsertEditorialNote(state:EditorState){
 const {$from,empty}=state.selection;
 return empty&&editorialNoteLocation(Array.from({length:$from.depth+1},(_,i)=>$from.node(i).type.name))&&listEditorNotes(state.doc).length<MAX_EDITORIAL_NOTES;
}
export function noteTransaction(state:EditorState,position:number|null,attrs:EditorialNote|null){
 const tr=state.tr;
 if(position===null){
  if(!attrs||!canInsertEditorialNote(state))throw Error('DOCUMENT_NOTE_INVALID');
  const node=state.schema.nodes.editorialNote.create(editorialNote(attrs),undefined,[]);
  tr.replaceWith(state.selection.from,state.selection.to,node);
 }else{
  const node=state.doc.nodeAt(position);
  if(node?.type.name!=='editorialNote')throw Error('DOCUMENT_NOTE_INVALID');
  if(attrs)tr.setNodeMarkup(position,undefined,editorialNote(attrs),[]);
  else tr.delete(position,position+node.nodeSize);
 }
 assertValidDocument(tr.doc.toJSON());
 return tr;
}
function readNote(el:HTMLElement):EditorialNote|false{
 try{return editorialNote({kind:el.getAttribute('data-note-kind'),body:el.getAttribute('data-note-body')});}
 catch{return false;}
}
export function editorialNoteExtensions(onInvalid:()=>void){
 return [Node.create({
   name:'editorialNote',group:'inline',inline:true,atom:true,selectable:true,marks:'',
   addAttributes(){return {
    kind:{default:'note',rendered:false,parseHTML:el=>el.getAttribute('data-note-kind')},
    body:{default:'',rendered:false,parseHTML:el=>el.getAttribute('data-note-body')}
   }},
   parseHTML(){return [{tag:'span[data-editorial-note]',getAttrs:(el:HTMLElement)=>readNote(el)}]},
   renderHTML({node}){const note=editorialNote(node.attrs);return ['span',{'data-editorial-note':'','data-note-kind':note.kind,'data-note-body':note.body,contenteditable:'false',title:note.body},'†'];},
   renderText(){return '';}
 }),Extension.create({
   name:'editorialNoteGuard',
   addProseMirrorPlugins(){return [new Plugin({
     filterTransaction(tr){
      if(!tr.docChanged)return true;
      let hasNote=false;
      tr.doc.descendants(n=>{if(n.type.name==='editorialNote')hasNote=true;return !hasNote;});
      if(!hasNote)return true;
      try{assertValidDocument(tr.doc.toJSON());return true;}catch{onInvalid();return false;}
     },
     props:{decorations(state){
       const notes=listEditorNotes(state.doc);
       return DecorationSet.create(state.doc,notes.map(n=>Decoration.node(n.pos,n.pos+1,{'data-note-number':String(n.number),'aria-label':String(n.number)+': '+n.body})));
     }}
   })]}
 })];
}
