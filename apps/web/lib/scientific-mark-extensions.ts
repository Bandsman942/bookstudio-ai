import {Extension,Mark} from '@tiptap/core';
import {closeHistory} from '@tiptap/pm/history';
import {Plugin,TextSelection,type EditorState} from '@tiptap/pm/state';
import {assertValidDocument,SCIENTIFIC_MARKS,TEXT_COLORS,HIGHLIGHT_COLORS,isEditorialFontSize,isEditorialFontFamily,editorialFontLocation,type EditorialFontFamily} from '@bookstudio/domain';

function paletteMark(name:'editorialColor'|'editorialHighlight',attribute:string,palette:Record<string,unknown>){
 return Mark.create({
  name,
  addAttributes(){return {color:{default:null,
    parseHTML:el=>{const value=el.getAttribute(attribute);return value&&Object.hasOwn(palette,value)?value:null;},
    renderHTML:attrs=>typeof attrs.color==='string'&&Object.hasOwn(palette,attrs.color)?{[attribute]:attrs.color}:{}
  }}},
  parseHTML(){return [{tag:'span['+attribute+']',getAttrs:(el:HTMLElement)=>Object.hasOwn(palette,el.getAttribute(attribute)??'')?null:false}]},
  renderHTML({HTMLAttributes}){return ['span',HTMLAttributes,0]},
 });
}
function scriptMark(name:'superscript'|'subscript',tag:'sup'|'sub',other:string){
 return Mark.create({name,excludes:other+' code',parseHTML(){return [{tag}]},renderHTML(){return [tag,0]}});
}
function fontSizeMark(){
 return Mark.create({
  name:'editorialFontSize',excludes:'editorialFontSize code',
  addAttributes(){return {pt:{default:null,
   parseHTML:el=>{const raw=el.getAttribute('data-editorial-font-size');const pt=Number(raw);return raw!==null&&String(pt)===raw&&isEditorialFontSize(pt)?pt:null;},
   renderHTML:attrs=>isEditorialFontSize(attrs.pt)?{'data-editorial-font-size':String(attrs.pt)}:{}
  }}},
  parseHTML(){return [{tag:'span[data-editorial-font-size]',getAttrs:(el:HTMLElement)=>{
   const raw=el.getAttribute('data-editorial-font-size');const pt=Number(raw);
   return raw!==null&&String(pt)===raw&&isEditorialFontSize(pt)?null:false;
  }}]},
  renderHTML({HTMLAttributes}){return ['span',HTMLAttributes,0]},
 });
}
/** Compatible root textblocks, or one cell paragraph. No code or atomic notes. */
export function selectedFontSize(state:EditorState):{allowed:boolean;size:number|null;mixed:boolean}{
 const sel=state.selection;
 const disabled={allowed:false,size:null,mixed:false};
 if(!(sel instanceof TextSelection)||sel.empty)return disabled;
 const path=($pos:typeof sel.$from)=>Array.from({length:$pos.depth+1},(_,i)=>$pos.node(i).type.name);
 if(!editorialFontLocation(path(sel.$from))||!editorialFontLocation(path(sel.$to)))return disabled;
 if(!sel.$from.sameParent(sel.$to)){
   if(sel.$from.depth!==1||sel.$to.depth!==1)return disabled;
   let blocked=false;
   state.doc.nodesBetween(sel.from,sel.to,(node,_pos,parent)=>{
     if(parent===state.doc){if(!['paragraph','heading'].includes(node.type.name))blocked=true;return false;}
     return false;
   });
   if(blocked)return disabled;
 }
 const sizes=new Set<number|null>();let invalid=false;
 state.doc.nodesBetween(sel.from,sel.to,node=>{
  if(node.isText){
   if(node.marks.some(m=>m.type.name==='code'))invalid=true;
   const mark=node.marks.find(m=>m.type.name==='editorialFontSize');
   sizes.add(mark&&isEditorialFontSize(mark.attrs.pt)?mark.attrs.pt:null);
  }else if(node.isInline)invalid=true;
 });
 if(invalid||!sizes.size)return disabled;
 return {allowed:true,size:sizes.size===1?([...sizes][0]??null):null,mixed:sizes.size>1};
}
export function fontSizeTransaction(state:EditorState,pt:number|null){
 if(!selectedFontSize(state).allowed||(pt!==null&&!isEditorialFontSize(pt)))throw Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
 const mark=state.schema.marks.editorialFontSize;
 const tr=closeHistory(state.tr).removeMark(state.selection.from,state.selection.to,mark);
 if(pt!==null)tr.addMark(state.selection.from,state.selection.to,mark.create({pt}));
 assertValidDocument(tr.doc.toJSON());
 return tr;
}
function fontFamilyMark(){
 return Mark.create({
  name:'editorialFontFamily',excludes:'editorialFontFamily code',
  addAttributes(){return {family:{default:null,
   parseHTML:el=>{const v=el.getAttribute('data-editorial-font-family');return isEditorialFontFamily(v)?v:null;},
   renderHTML:attrs=>isEditorialFontFamily(attrs.family)?{'data-editorial-font-family':attrs.family}:{}
  }}},
  parseHTML(){return [{tag:'span[data-editorial-font-family]',getAttrs:(el:HTMLElement)=>isEditorialFontFamily(el.getAttribute('data-editorial-font-family'))?null:false}]},
  renderHTML({HTMLAttributes}){return ['span',HTMLAttributes,0]},
 });
}
export function selectedFontFamily(state:EditorState):{allowed:boolean;family:EditorialFontFamily|null;mixed:boolean}{
 if(!selectedFontSize(state).allowed)return {allowed:false,family:null,mixed:false};
 const families=new Set<EditorialFontFamily|null>();
 state.doc.nodesBetween(state.selection.from,state.selection.to,node=>{
  if(node.isText){const v=node.marks.find(m=>m.type.name==='editorialFontFamily')?.attrs.family;families.add(isEditorialFontFamily(v)?v:null);}
 });
 return {allowed:true,family:families.size===1?([...families][0]??null):null,mixed:families.size>1};
}
export function fontFamilyTransaction(state:EditorState,family:EditorialFontFamily|null){
 if(!selectedFontFamily(state).allowed||(family!==null&&!isEditorialFontFamily(family)))throw Error('DOCUMENT_SCIENTIFIC_MARK_INVALID');
 const mark=state.schema.marks.editorialFontFamily;
 const tr=closeHistory(state.tr).removeMark(state.selection.from,state.selection.to,mark);
 if(family!==null)tr.addMark(state.selection.from,state.selection.to,mark.create({family}));
 assertValidDocument(tr.doc.toJSON());return tr;
}
export function scientificMarkExtensions(onInvalid:()=>void){
 return [paletteMark('editorialColor','data-editorial-color',TEXT_COLORS),
  paletteMark('editorialHighlight','data-editorial-highlight',HIGHLIGHT_COLORS),
  scriptMark('superscript','sup','subscript'),scriptMark('subscript','sub','superscript'),fontSizeMark(),fontFamilyMark(),
  Extension.create({name:'scientificMarkGuard',addProseMirrorPlugins(){return [new Plugin({
    filterTransaction(tr){
      if(!tr.docChanged)return true;
      let marked=false;
      tr.doc.descendants(n=>{if(n.marks.some(m=>SCIENTIFIC_MARKS.some(name=>name===m.type.name)))marked=true;return !marked;});
      if(!marked)return true;
      try{assertValidDocument(tr.doc.toJSON());return true;}catch{onInvalid();return false;}
    }
  })]}})];
}
