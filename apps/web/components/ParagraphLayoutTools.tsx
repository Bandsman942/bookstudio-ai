'use client';
import type {Editor} from '@tiptap/core';
import {useEditorState} from '@tiptap/react';
import {PARAGRAPH_ALIGNMENTS,PARAGRAPH_INDENTS,PARAGRAPH_LINE_SPACING,type ParagraphLayout} from '@bookstudio/domain';
import {changeParagraphLayout,selectedParagraphLayout} from '@/lib/paragraph-layout-extension';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
import AppIcon,{type AppIconName} from './AppIcon';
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
 const alignIcons={left:'alignLeft',center:'alignCenter',right:'alignRight',justify:'alignJustify'} as const satisfies Record<string,AppIconName>;
 const enabled=!!layout&&editor.isEditable;
 return <div className="ribbon-group"><div className="table-ribbon-controls ribbon-layout-controls">
  <div className="ribbon-tools" role="group" aria-label={fr?'Alignement':'Alignment'}>{PARAGRAPH_ALIGNMENTS.map(v=><button key={v} type="button" className={'ribbon-tool'+(layout?.textAlign===v?' is-active':'')} aria-label={labels[v]} title={labels[v]} aria-pressed={layout?.textAlign===v} disabled={!enabled} onMouseDown={e=>e.preventDefault()} onClick={()=>update({textAlign:v})}><AppIcon name={alignIcons[v]} size={18}/></button>)}<button type="button" className="ribbon-tool" aria-label={fr?'Alignement par défaut':'Default alignment'} title={fr?'Alignement par défaut':'Default alignment'} aria-pressed={!!layout&&layout.textAlign===null} disabled={!enabled} onMouseDown={e=>e.preventDefault()} onClick={()=>update({textAlign:null})}><AppIcon name="refresh" size={16}/></button></div>
  <label className="ribbon-select-label" title={fr?'Retrait':'Indent'}><AppIcon name="indent" size={19}/><span className="sr-only">{fr?'Retrait':'Indent'}</span><select disabled={!enabled} value={layout?.firstLineIndent??''} onChange={e=>update({firstLineIndent:e.target.value===''?null:Number(e.target.value)})}><option value="">{d}</option>{PARAGRAPH_INDENTS.map(v=><option key={v} value={v}>{v} pt</option>)}</select></label>
  <label className="ribbon-select-label" title={fr?'Interligne':'Line spacing'}><AppIcon name="lineSpacing" size={19}/><span className="sr-only">{fr?'Interligne':'Line spacing'}</span><select disabled={!enabled} value={layout?.lineSpacing??''} onChange={e=>update({lineSpacing:e.target.value===''?null:Number(e.target.value)})}><option value="">{d}</option>{PARAGRAPH_LINE_SPACING.map(v=><option key={v} value={v}>{v}</option>)}</select></label>
  <button type="button" className="ribbon-tool" aria-label={fr?'Réinitialiser la typographie':'Reset typography'} title={fr?'Réinitialiser la typographie':'Reset typography'} disabled={!enabled} onMouseDown={e=>e.preventDefault()} onClick={()=>update({textAlign:null,firstLineIndent:null,lineSpacing:null})}><AppIcon name="clear" size={19}/></button>
 </div><small>{fr?'TYPOGRAPHIE · paragraphe actif':'TYPOGRAPHY · active paragraph'}</small></div>;
}
