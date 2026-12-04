'use client';
import type {Editor} from '@tiptap/core';
import {useEditorState} from '@tiptap/react';
import {EDITORIAL_FONT_SIZES} from '@bookstudio/domain';
import {selectedFontSize,fontSizeTransaction} from '@/lib/scientific-mark-extensions';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
import AppIcon from './AppIcon';
export default function FontSizeTools({editor}:{editor:Editor}){
 const {locale}=useAppPreferences(),{notify}=useToast(),fr=locale==='fr';
 const selected=useEditorState({editor,selector:({editor:e})=>e?selectedFontSize(e.state):null});
 const label=fr?'Taille des caractères (pt)':'Font size (pt)';
 const enabled=editor.isEditable&&!!selected?.allowed;
 function apply(value:string){
  if(!editor.isEditable)return;
  try{const tr=fontSizeTransaction(editor.state,value===''?null:Number(value));if(tr.docChanged)editor.view.dispatch(tr);editor.view.focus();}
  catch{notify({tone:'warning',title:fr?'Taille non appliquée':'Font size not applied',detail:fr?'Sélectionnez du texte dans un ou plusieurs paragraphes ou titres principaux, ou dans un paragraphe de cellule.':'Select text in one or more root paragraphs or headings, or one cell paragraph.',key:'font-size-invalid'});}
 }
 return <label className="ribbon-select-label ribbon-font-size" title={enabled?label:(fr?'Sélectionnez du texte dans des paragraphes ou titres principaux, ou un paragraphe de cellule.':'Select text in root paragraphs or headings, or one cell paragraph.')}>
  <AppIcon name="styles" size={18}/><span className="sr-only">{label}</span>
  <select aria-label={label} disabled={!enabled} value={selected?.mixed?'mixed':selected?.size??''} onChange={e=>apply(e.target.value)}>
   <option value="">{fr?'Style':'Style'}</option>
   {selected?.mixed&&<option value="mixed" disabled>{fr?'Mixte':'Mixed'}</option>}
   {EDITORIAL_FONT_SIZES.map(pt=><option key={pt} value={pt}>{pt} pt</option>)}
  </select>
 </label>;
}
