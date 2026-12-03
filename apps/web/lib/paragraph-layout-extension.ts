import {Extension} from '@tiptap/core';
import {Plugin,type EditorState,type Transaction} from '@tiptap/pm/state';
import {Decoration,DecorationSet} from '@tiptap/pm/view';
import type {Node as PMNode} from '@tiptap/pm/model';
import {assertValidDocument,paragraphLayout,editorialParagraphStyle,isEditorialParagraphStyle,tableCaptionNumbers,tableCaptionPrefix,equationNumbers,equationSuffix,type EditorialParagraphStyle,type ParagraphLayout} from '@bookstudio/domain';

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
export function selectedEditorialStyle(state:EditorState):{pos:number;style:EditorialParagraphStyle|null}|null{
 const selected=selectedParagraphLayout(state);
 if(!selected||state.selection.$from.parent.type.name!=='paragraph')return null;
 return {pos:selected.pos,style:editorialParagraphStyle(state.selection.$from.parent.attrs)};
}
export function changeEditorialStyle(state:EditorState,style:EditorialParagraphStyle|null):Transaction|null{
 const selected=selectedEditorialStyle(state);
 if(!selected)return null;
 if(style!==null&&!isEditorialParagraphStyle(style))throw Error('DOCUMENT_TYPOGRAPHY_INVALID');
 const node=state.doc.nodeAt(selected.pos);
 if(!node)return null;
 const tr=state.tr.setNodeMarkup(selected.pos,undefined,{...node.attrs,editorialStyle:style});
 assertValidDocument(tr.doc.toJSON());return tr;
}
function readLayoutStyle<K extends keyof ParagraphLayout>(key:K,value:unknown):ParagraphLayout[K]{
 try{return paragraphLayout({[key]:value})[key];}catch{return null;}
}
/** Decoration-only labels: no changes to JSON, history, clipboard or revisions. */
export function tableCaptionDecorations(doc:PMNode):DecorationSet{
 const blocks:{type:string;attrs:unknown;content?:{type:string;text?:string}[]}[]=[];
 doc.forEach(node=>{
  const block:typeof blocks[number]={type:node.type.name,attrs:node.attrs};
  if(node.type.name==='paragraph'&&node.attrs.editorialStyle==='equation'){
   block.content=[];node.forEach(child=>{if(child.isText)block.content!.push({type:'text',text:child.text});});
  }
  blocks.push(block);
 });
 const numbers=tableCaptionNumbers({content:blocks}),equations=equationNumbers({content:blocks}),decorations:Decoration[]=[];
 doc.forEach((node,offset,index)=>{
  if(numbers.has(index)){
   const number=numbers.get(index);
   decorations.push(Decoration.node(offset,offset+node.nodeSize,
    number==null?{'data-table-caption-orphan':'true'}:{'data-table-caption-number':tableCaptionPrefix(number)}));
  }
  const eq=equations.get(index);
  if(eq!==undefined)decorations.push(Decoration.node(offset,offset+node.nodeSize,{'data-equation-number':equationSuffix(eq)}));
 });
 return DecorationSet.create(doc,decorations);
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
  },{types:['paragraph'],attributes:{editorialStyle:{default:null,
    parseHTML:el=>{const v=el.getAttribute('data-editorial-paragraph-style');return isEditorialParagraphStyle(v)?v:null;},
    renderHTML:attrs=>isEditorialParagraphStyle(attrs.editorialStyle)?{'data-editorial-paragraph-style':attrs.editorialStyle}:{}
  }}}]},
  addProseMirrorPlugins(){return [new Plugin({
    filterTransaction(tr){
      if(!tr.docChanged)return true;
      let styled=false;
      tr.doc.descendants(n=>{
        if(['paragraph','heading'].includes(n.type.name)&&['textAlign','firstLineIndent','lineSpacing','editorialStyle'].some(k=>n.attrs[k]!=null))styled=true;
        return !styled;
      });
      if(!styled)return true;
      try{assertValidDocument(tr.doc.toJSON());return true;}catch{onInvalid();return false;}
    }
  }),new Plugin<DecorationSet>({
    state:{init:(_config,state)=>tableCaptionDecorations(state.doc),apply:(tr,old)=>tr.docChanged?tableCaptionDecorations(tr.doc):old},
    props:{decorations(state){return this.getState(state);}}
  })]}
 });
}
