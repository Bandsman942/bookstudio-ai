import {Extension,Mark} from '@tiptap/core';
import {Plugin} from '@tiptap/pm/state';
import {assertValidDocument,SCIENTIFIC_MARKS,TEXT_COLORS,HIGHLIGHT_COLORS} from '@bookstudio/domain';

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
export function scientificMarkExtensions(onInvalid:()=>void){
 return [paletteMark('editorialColor','data-editorial-color',TEXT_COLORS),
  paletteMark('editorialHighlight','data-editorial-highlight',HIGHLIGHT_COLORS),
  scriptMark('superscript','sup','subscript'),scriptMark('subscript','sub','superscript'),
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
