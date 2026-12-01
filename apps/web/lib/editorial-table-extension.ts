import {Extension,Node,mergeAttributes} from '@tiptap/core';
import {Plugin} from '@tiptap/pm/state';
import {goToNextCell,tableEditing} from '@tiptap/pm/tables';
import {assertValidDocument} from '@bookstudio/domain';

const roles:Record<string,string>={table:'table',tableRow:'row',tableCell:'cell',tableHeader:'header_cell'};
const Table=Node.create({
 name:'table',group:'block',content:'tableRow+',isolating:true,
 parseHTML(){return [{tag:'table'}]},
 renderHTML({HTMLAttributes}){return ['div',{class:'tableWrapper'},['table',mergeAttributes(HTMLAttributes),['tbody',0]]]},
});
const Row=Node.create({
 name:'tableRow',content:'(tableCell | tableHeader)*',
 parseHTML(){return [{tag:'tr'}]},
 renderHTML({HTMLAttributes}){return ['tr',HTMLAttributes,0]},
});
function cell(name:'tableCell'|'tableHeader',tag:'td'|'th'){
 return Node.create({
  name,content:'paragraph+',isolating:true,
  addAttributes(){return {
    colspan:{default:1,parseHTML:el=>Number(el.getAttribute('colspan')||1)},
    rowspan:{default:1,parseHTML:el=>Number(el.getAttribute('rowspan')||1)},
    colwidth:{default:null,parseHTML:el=>{
      const raw=el.getAttribute('data-colwidth');
      return raw?raw.split(',').map(Number):null;
    },renderHTML:attrs=>attrs.colwidth?{'data-colwidth':attrs.colwidth.join(',')}:{}}
  }},
  parseHTML(){return [{tag}]},
  renderHTML({HTMLAttributes}){return [tag,HTMLAttributes,0]},
 });
}
export function editorialTableExtensions(onInvalid:()=>void){
 return [Table,Row,cell('tableCell','td'),cell('tableHeader','th'),Extension.create({
  name:'editorialTableGuard',
  extendNodeSchema(extension){
   return roles[extension.name]?{tableRole:roles[extension.name]}:{};
  },
  addKeyboardShortcuts(){return {
    Tab:()=>goToNextCell(1)(this.editor.state,this.editor.view.dispatch),
    'Shift-Tab':()=>goToNextCell(-1)(this.editor.state,this.editor.view.dispatch)
  }},
  addProseMirrorPlugins(){return [new Plugin({
    filterTransaction(tr){
      if(!tr.docChanged)return true;
      let hasTable=false;
      tr.doc.descendants(n=>{if(n.type.name==='table')hasTable=true;return !hasTable;});
      if(!hasTable)return true;
      try{assertValidDocument(tr.doc.toJSON(),true);return true;}
      catch{onInvalid();return false;}
    }
  }),tableEditing({allowTableNodeSelection:true})]},
 })];
}
