'use client';
import {useState} from 'react';
import type {Editor} from '@tiptap/core';
import {useEditorState} from '@tiptap/react';
import type {Command} from '@tiptap/pm/state';
import {addRowAfter,addRowBefore,addColumnAfter,addColumnBefore,deleteRow,deleteColumn,deleteTable,mergeCells,splitCell,toggleHeaderRow} from '@tiptap/pm/tables';
import {assertValidDocument} from '@bookstudio/domain';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
import AppIcon,{type AppIconName} from './AppIcon';
export default function TableTools({editor}:{editor:Editor}){
 const {locale}=useAppPreferences(),{notify}=useToast(),fr=locale==='fr';
 const [rows,setRows]=useState(3),[cols,setCols]=useState(3);
 const selected=useEditorState({editor,selector:({editor:e})=>{
   if(!e)return {inside:false,insert:false};
   const s=e.state.selection;
   return {inside:e.isActive('table'),insert:s.empty&&s.$from.depth===1&&s.$from.parent.type.name==='paragraph'};
 }})??{inside:false,insert:false};
 const invalid=()=>notify({tone:'warning',title:fr?'Action tableau indisponible':'Table action unavailable',detail:fr?'Sélectionnez des cellules compatibles ou réduisez les dimensions. Aucune donnée n’a été modifiée.':'Select compatible cells or reduce dimensions. No data was changed.',key:'table-action'});
 const execute=(command:Command,destructive=false)=>{
   if(!editor.isEditable)return;
   if(destructive&&!window.confirm(fr?'Supprimer les cellules et leur contenu ? Cette action peut être annulée avant de quitter le chapitre.':'Delete the cells and their content? You can undo before leaving the chapter.'))return;
   try{
     if(!command(editor.state,tr=>{
       assertValidDocument(tr.doc.toJSON(),true);editor.view.dispatch(tr);
     }))invalid();
     editor.view.focus();
   }catch{invalid();}
 };
 const insert=()=>{
   if(!editor.isEditable||!selected.insert||!Number.isSafeInteger(rows)||!Number.isSafeInteger(cols)||rows<1||rows>10||cols<1||cols>10)return invalid();
   const content={type:'table',content:Array.from({length:rows},(_,r)=>({type:'tableRow',content:Array.from({length:cols},()=>({type:r===0?'tableHeader':'tableCell',attrs:{colspan:1,rowspan:1,colwidth:null},content:[{type:'paragraph'}]}))}))};
   const pos=editor.state.selection.$from.after(1);
   if(!editor.chain().focus().insertContentAt(pos,[content,{type:'paragraph'}]).run())invalid();
 };
 const b=(label:string,icon:AppIconName,cmd:Command,danger=false)=><button key={label} type="button" className={"ribbon-tool"+(danger?" ribbon-danger":"")} aria-label={label} title={label} onMouseDown={e=>e.preventDefault()} disabled={!editor.isEditable||!selected.inside} onClick={()=>execute(cmd,danger)}><AppIcon name={icon} size={19}/></button>;
 return <div className="ribbon-group"><div className="table-ribbon-controls ribbon-table-controls"><div className="ribbon-table-insert">
  <label>{fr?'Lignes':'Rows'}<input disabled={!editor.isEditable} type="number" min={1} max={10} value={rows} onChange={e=>setRows(Number(e.target.value))}/></label>
  <label>{fr?'Colonnes':'Columns'}<input disabled={!editor.isEditable} type="number" min={1} max={10} value={cols} onChange={e=>setCols(Number(e.target.value))}/></label>
  <button type="button" className="ribbon-tool ribbon-primary-tool" aria-label={fr?'Insérer tableau':'Insert table'} title={fr?'Insérer tableau':'Insert table'} onMouseDown={e=>e.preventDefault()} disabled={!editor.isEditable||!selected.insert} onClick={insert}><AppIcon name="table" size={23}/></button></div><div className="ribbon-tools ribbon-tools-grid">
  {b(fr?'Ligne ↑':'Row above','rowAbove',addRowBefore)}
  {b(fr?'Ligne ↓':'Row below','rowBelow',addRowAfter)}
  {b(fr?'Colonne ←':'Column left','columnLeft',addColumnBefore)}
  {b(fr?'Colonne →':'Column right','columnRight',addColumnAfter)}
  {b(fr?'Suppr. ligne':'Delete row','rowDelete',deleteRow,true)}
  {b(fr?'Suppr. colonne':'Delete column','columnDelete',deleteColumn,true)}
  {b(fr?'Fusionner':'Merge cells','cellMerge',mergeCells)}
  {b(fr?'Scinder':'Split cell','cellSplit',splitCell)}
  {b(fr?'En-tête':'Header row','tableHeader',toggleHeaderRow)}
  {b(fr?'Suppr. tableau':'Delete table','tableDelete',deleteTable,true)}
 </div></div><small>{fr?'TABLEAUX · Tab / Maj+Tab':'TABLES · Tab / Shift+Tab'}</small></div>;
}
