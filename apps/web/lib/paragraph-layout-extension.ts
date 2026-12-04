import {Extension} from '@tiptap/core';
import {closeHistory} from '@tiptap/pm/history';
import {Plugin,TextSelection,type EditorState,type Transaction} from '@tiptap/pm/state';
import {Decoration,DecorationSet} from '@tiptap/pm/view';
import type {Node as PMNode} from '@tiptap/pm/model';
import {assertValidDocument,paragraphLayout,editorialParagraphStyle,isEditorialParagraphStyle,tableCaptionNumbers,tableCaptionPrefix,equationNumbers,equationSuffix,type EditorialParagraphStyle,type ParagraphLayout} from '@bookstudio/domain';

type LayoutTarget={pos:number;node:PMNode};
type LayoutSelection={pos:number;layout:ParagraphLayout;count:number;mixed:Record<keyof ParagraphLayout,boolean>};
/** Paragraph attributes apply to every touched compatible root block, not
 * merely the selected characters. Nested/structural selections are refused
 * as a whole, so formatting never silently skips unsupported blocks. */
function selectedLayoutTargets(state:EditorState):LayoutTarget[]|null{
 const sel=state.selection;
 if(!(sel instanceof TextSelection)||sel.$from.depth!==1||sel.$to.depth!==1)return null;
 const targets:LayoutTarget[]=[];let invalid=false;
 const first=sel.$from.before(1),last=sel.$to.before(1);
 // Ending at the very start of the next paragraph excludes that paragraph.
 const end=first!==last&&sel.$to.parentOffset===0?last:sel.to;
 if(first===last){
   const node=state.doc.nodeAt(first);
   return node&&['paragraph','heading'].includes(node.type.name)?[{pos:first,node}]:null;
 }
 state.doc.nodesBetween(first,end,(node,pos,parent)=>{
   if(parent!==state.doc)return false;
   if(!['paragraph','heading'].includes(node.type.name))invalid=true;
   else targets.push({pos,node});
   return false;
 });
 return !invalid&&targets.length?targets:null;
}
export function selectedParagraphLayout(state:EditorState):LayoutSelection|null{
 const targets=selectedLayoutTargets(state);if(!targets)return null;
 const layouts=targets.map(t=>paragraphLayout(t.node.attrs));
 const layout=layouts[0];
 const mixed={textAlign:layouts.some(x=>x.textAlign!==layout.textAlign),firstLineIndent:layouts.some(x=>x.firstLineIndent!==layout.firstLineIndent),lineSpacing:layouts.some(x=>x.lineSpacing!==layout.lineSpacing)};
 return {pos:targets[0].pos,layout,count:targets.length,mixed};
}
export function changeParagraphLayout(state:EditorState,patch:Partial<ParagraphLayout>):Transaction|null{
 const targets=selectedLayoutTargets(state);if(!targets)return null;
 const tr=closeHistory(state.tr);
 for(const {pos,node} of targets){
   const layout=paragraphLayout({...paragraphLayout(node.attrs),...patch});
   if(Object.keys(layout).some(k=>node.attrs[k]!==layout[k as keyof ParagraphLayout]))tr.setNodeMarkup(pos,undefined,{...node.attrs,...layout});
 }
 if(tr.docChanged)tr.setSelection(TextSelection.create(tr.doc,state.selection.anchor,state.selection.head));
 assertValidDocument(tr.doc.toJSON());
 return tr;
}
export function selectedEditorialStyle(state:EditorState):{pos:number;style:EditorialParagraphStyle|null;count:number;mixed:boolean}|null{
 const targets=selectedLayoutTargets(state);
 if(!targets||targets.some(t=>t.node.type.name!=='paragraph'))return null;
 const style=editorialParagraphStyle(targets[0].node.attrs);
 return {pos:targets[0].pos,style,count:targets.length,mixed:targets.some(t=>editorialParagraphStyle(t.node.attrs)!==style)};
}
export function changeEditorialStyle(state:EditorState,style:EditorialParagraphStyle|null):Transaction|null{
 const targets=selectedLayoutTargets(state);
 if(!targets||targets.some(t=>t.node.type.name!=='paragraph'))return null;
 if(style!==null&&!isEditorialParagraphStyle(style))throw Error('DOCUMENT_TYPOGRAPHY_INVALID');
 const tr=closeHistory(state.tr);
 for(const {pos,node} of targets)if(node.attrs.editorialStyle!==style)tr.setNodeMarkup(pos,undefined,{...node.attrs,editorialStyle:style});
 if(tr.docChanged)tr.setSelection(TextSelection.create(tr.doc,state.selection.anchor,state.selection.head));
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
