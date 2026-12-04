'use client';
import type {Editor} from '@tiptap/core';
import {useEditorState} from '@tiptap/react';
import {EDITORIAL_FONT_FAMILIES,isEditorialFontFamily} from '@bookstudio/domain';
import {selectedFontFamily,fontFamilyTransaction} from '@/lib/scientific-mark-extensions';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
export default function FontFamilyTools({editor}:{editor:Editor}){
 const {locale}=useAppPreferences(),{notify}=useToast(),fr=locale==='fr';
 const selected=useEditorState({editor,selector:({editor:e})=>e?selectedFontFamily(e.state):null});
 const label=fr?'Famille de police':'Font family',enabled=editor.isEditable&&!!selected?.allowed;
 function apply(value:string){
  if(!editor.isEditable||(value!==''&&!isEditorialFontFamily(value)))return;
  try{const tr=fontFamilyTransaction(editor.state,value===''?null:isEditorialFontFamily(value)?value:null);if(tr.docChanged)editor.view.dispatch(tr);editor.view.focus();}
  catch{notify({tone:'warning',title:fr?'Police non appliquée':'Font not applied',detail:fr?'Sélectionnez du texte dans un ou plusieurs paragraphes ou titres principaux, ou un paragraphe de cellule.':'Select text in one or more root paragraphs or headings, or one cell paragraph.',key:'font-family-invalid'});}
 }
 return <label className="ribbon-select-label ribbon-font-family" title={enabled?label:(fr?'Sélectionnez du texte dans des paragraphes ou titres principaux, ou un paragraphe de cellule.':'Select text in root paragraphs or headings, or one cell paragraph.')}>
 <span className="sr-only">{label}</span><select aria-label={label} disabled={!enabled} value={selected?.mixed?'mixed':selected?.family??''} onChange={e=>apply(e.target.value)}>
 <option value="">{fr?'Police du style':'Style font'}</option>{selected?.mixed&&<option value="mixed" disabled>{fr?'Mixte':'Mixed'}</option>}
 {Object.entries(EDITORIAL_FONT_FAMILIES).map(([key,name])=><option key={key} value={key}>{name}</option>)}
 </select></label>;
}
