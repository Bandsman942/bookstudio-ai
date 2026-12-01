import {Extension} from '@tiptap/core';
import {Plugin,type EditorState,type Transaction} from '@tiptap/pm/state';
import {assertValidDocument,paragraphLayout,type ParagraphLayout} from '@bookstudio/domain';

export function selectedParagraphLayout(state:EditorState):{pos:number;layout:ParagraphLayout}|null{
 const {$from,$to}=state.selection;
 if($from.depth!==1||$to.depth!==1||$from.before(1)!==$to.before(1)||!['paragraph','heading'].includes($from.parent.type.name))return null;
 return {pos:$from.before(1),layout:paragraphLayout($from.parent.attrs)};
}
export function changeParagraphLayout(state:EditorState,patch:Partial<ParagraphLayout>):Transaction|null{
 const current=selectedParagraphLayout(state);
 if(!current)return null;
 const node=state.doc.nodeAt(current.pos);
 if(!node)return null;
 const layout=paragraphLayout({...current.layout,...patch});
 const tr=state.tr.setNodeMarkup(current.pos,undefined,{...node.attrs,...layout});
 assertValidDocument(tr.doc.toJSON());
 return tr;
}
function readLayoutStyle<K extends keyof ParagraphLayout>(key:K,value:unknown):ParagraphLayout[K]{
 try{return paragraphLayout({[key]:value})[key];}catch{return null;}
}
export function paragraphLayoutExtension(onInvalid:()=>void){
 return Extension.create({
  name:'paragraphLayout',
  addGlobalAttributes(){return [{
    types:['paragraph','heading'],
    attributes:{
      textAlign:{default:null,parseHTML:el=>readLayoutStyle('textAlign',el.style.textAlign||null),renderHTML:attrs=>attrs.textAlign?{style:'text-align:'+paragraphLayout(attrs).textAlign}:{}},
      firstLineIndent:{default:null,parseHTML:el=>readLayoutStyle('firstLineIndent',/^\\d+pt$/.test(el.style.textIndent)?Number.parseInt(el.style.textIndent,10):null),renderHTML:attrs=>attrs.firstLineIndent!==null?{style:'text-indent:'+paragraphLayout(attrs).firstLineIndent+'pt'}:{}},
      lineSpacing:{default:null,parseHTML:el=>readLayoutStyle('lineSpacing',el.style.lineHeight?Number(el.style.lineHeight):null),renderHTML:attrs=>attrs.lineSpacing!==null?{style:'line-height:'+paragraphLayout(attrs).lineSpacing}:{}},
    }
  }]},
  addProseMirrorPlugins(){return [new Plugin({
    filterTransaction(tr){
      if(!tr.docChanged)return true;
      let styled=false;
      tr.doc.descendants(n=>{
        if(['paragraph','heading'].includes(n.type.name)&&['textAlign','firstLineIndent','lineSpacing'].some(k=>n.attrs[k]!=null))styled=true;
        return !styled;
      });
      if(!styled)return true;
      try{assertValidDocument(tr.doc.toJSON());return true;}catch{onInvalid();return false;}
    }
  })]}
 });
}
