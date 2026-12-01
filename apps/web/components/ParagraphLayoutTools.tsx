'use client';
import type {Editor} from '@tiptap/core';
import {useEditorState} from '@tiptap/react';
import {PARAGRAPH_ALIGNMENTS,PARAGRAPH_INDENTS,PARAGRAPH_LINE_SPACING,type ParagraphLayout,type ParagraphAlignment} from '@bookstudio/domain';
import {changeParagraphLayout,selectedParagraphLayout} from '@/lib/paragraph-layout-extension';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
export default function ParagraphLayoutTools({editor}:{editor:Editor}){
 const {locale}=useAppPreferences(),{notify}=useToast(),fr=locale==='fr';
 const selection=useEditorState({editor,selector:({editor:e})=>e?selectedParagraphLayout(e.state):null});
 const layout=selection?.layout;
 const update=(patch:Partial<ParagraphLayout>)=>{
  if(!editor.isEditable)return;
  try{
   const tr=changeParagraphLayout(editor.state,patch);
   if(!tr)throw new Error('SELECTION_INVALID');
   editor.view.dispatch(tr);editor.view.focus();
  }catch{notify({tone:'warning',title:fr?'Mise en forme indisponible':'Formatting unavailable',detail:fr?'Placez le curseur dans un seul paragraphe ou titre principal.':'Place the cursor in a single top-level paragraph or heading.',key:'layout-action'});}
 };
 const labels=fr?{left:'Gauche',center:'Centré',right:'Droite',justify:'Justifié'}:{left:'Left',center:'Center',right:'Right',justify:'Justify'};
 const d=fr?'Par défaut':'Default';
 return <div className="ribbon-group"><div className="table-ribbon-controls">
  <label>{fr?'Alignement':'Alignment'}<select disabled={!layout} value={layout?.textAlign??''} onChange={e=>update({textAlign:(e.target.value||null) as ParagraphAlignment|null})}><option value="">{d}</option>{PARAGRAPH_ALIGNMENTS.map(v=><option key={v} value={v}>{labels[v]}</option>)}</select></label>
  <label>{fr?'Retrait':'Indent'}<select disabled={!layout} value={layout?.firstLineIndent??''} onChange={e=>update({firstLineIndent:e.target.value===''?null:Number(e.target.value)})}><option value="">{d}</option>{PARAGRAPH_INDENTS.map(v=><option key={v} value={v}>{v} pt</option>)}</select></label>
  <label>{fr?'Interligne':'Line spacing'}<select disabled={!layout} value={layout?.lineSpacing??''} onChange={e=>update({lineSpacing:e.target.value===''?null:Number(e.target.value)})}><option value="">{d}</option>{PARAGRAPH_LINE_SPACING.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
  <button type="button" disabled={!layout} onMouseDown={e=>e.preventDefault()} onClick={()=>update({textAlign:null,firstLineIndent:null,lineSpacing:null})}>{fr?'Réinitialiser':'Reset'}</button>
 </div><small>{fr?'TYPOGRAPHIE · paragraphe actif':'TYPOGRAPHY · active paragraph'}</small></div>;
}
