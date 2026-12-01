'use client';
import {useState,useEffect,useRef} from 'react';
import {createPortal} from 'react-dom';
import type {Editor} from '@tiptap/core';
import type {Node as PMNode} from '@tiptap/pm/model';
import {useEditorState} from '@tiptap/react';
import {MAX_NOTE_TEXT,type EditorialNote} from '@bookstudio/domain';
import {canInsertEditorialNote,listEditorNotes,noteTransaction} from '@/lib/editorial-note-extension';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
import AppIcon from './AppIcon';

type Draft={doc:PMNode;position:number|null;from:number;kind:EditorialNote['kind'];body:string;number?:number};
export default function EditorialNoteTools({editor,canEdit}:{editor:Editor;canEdit:boolean}){
 const {locale}=useAppPreferences(),{notify}=useToast(),fr=locale==='fr';
 const state=useEditorState({editor,selector:({editor:e})=>e?{notes:listEditorNotes(e.state.doc),insert:canInsertEditorialNote(e.state)}:{notes:[],insert:false}});
 const [draft,setDraft]=useState<Draft|null>(null);
 const [error,setError]=useState('');
 const trigger=useRef<HTMLButtonElement>(null);
 const field=useRef<HTMLTextAreaElement>(null);
 useEffect(()=>{if(!draft)return;field.current?.focus();},[draft?.doc,draft?.position]);
 useEffect(()=>{
  if(!draft)return;
  const handler=(event:KeyboardEvent)=>{if(event.key==='Escape'){setDraft(null);setError('');trigger.current?.focus();}};
  window.addEventListener('keydown',handler);return ()=>window.removeEventListener('keydown',handler);
 },[!!draft]);
 function close(){setDraft(null);setError('');trigger.current?.focus();}
 function openNew(){if(!canEdit||!editor.isEditable||!canInsertEditorialNote(editor.state))return;
  setDraft({doc:editor.state.doc,position:null,from:editor.state.selection.from,kind:'note',body:''});setError('');}
 function openExisting(value:string){
  const note=listEditorNotes(editor.state.doc).find(n=>n.pos===Number(value));if(!note)return;
  setDraft({doc:editor.state.doc,position:note.pos,from:editor.state.selection.from,kind:note.kind,body:note.body,number:note.number});setError('');
 }
 function commit(remove=false){
  if(!draft||!canEdit||!editor.isEditable)return;
  try{
   if(editor.state.doc!==draft.doc||draft.position===null&&editor.state.selection.from!==draft.from)throw Error('NOTE_STALE');
   if(remove&&!window.confirm(fr?'Supprimer cette note ? Le texte principal est conservé.':'Delete this note? Main text is preserved.'))return;
   const tr=noteTransaction(editor.state,draft.position,remove?null:{kind:draft.kind,body:draft.body.trim()});
   editor.view.dispatch(tr);close();editor.view.focus();
   notify({tone:'success',title:remove?(fr?'Note retirée':'Note removed'):(fr?'Note enregistrée dans le brouillon':'Note saved in draft'),detail:fr?'La sauvegarde du chapitre suit son cycle habituel.':'Chapter autosave follows its normal cycle.',key:'note-edit'});
  }catch(e){setError(e instanceof Error&&e.message==='NOTE_STALE'?(fr?'Le manuscrit a changé. Fermez puis rouvrez cette note.':'The manuscript changed. Close and reopen this note.'):(fr?'Saisissez une note non vide de 2 000 caractères maximum, sur une seule ligne.':'Enter a nonempty one-line note of at most 2,000 characters.'));}
 }
 return <div className="ribbon-group"><div className="table-ribbon-controls">
 <button ref={trigger} type="button" className="ribbon-tool ribbon-primary-tool" aria-label={fr?'Ajouter une note':'Add note'} title={fr?'Ajouter une note':'Add note'} disabled={!canEdit||!editor.isEditable||!state?.insert} onMouseDown={e=>e.preventDefault()} onClick={openNew}><AppIcon name="noteAdd" size={23}/></button>
 <label className="ribbon-select-label" title={fr?'Consulter une note':'View a note'}><AppIcon name="note" size={19}/><span className="ribbon-count">{state?.notes.length??0}</span><select aria-label={fr?'Consulter une note':'View a note'} value="" disabled={!state?.notes.length} onChange={e=>openExisting(e.target.value)}>
 <option value="">{fr?'Consulter…':'View…'}</option>{state?.notes.map(n=><option key={n.pos} value={n.pos}>{n.number}. {n.kind==='citation'?(fr?'Citation':'Citation'):(fr?'Note':'Note')} — {n.body.slice(0,45)}</option>)}</select></label>
 </div><small title={fr?'Au curseur dans un paragraphe, titre principal, liste, citation ou cellule ; sans sélection.':'At the cursor in a paragraph, root heading, list, quotation or cell; without a selection.'}>{fr?'NOTES ET CITATIONS':'NOTES & CITATIONS'}</small>
 {draft&&createPortal(<div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)close();}}>
 <form className="modal editorial-note-modal" role="dialog" aria-modal="true" aria-label={fr?'Note éditoriale':'Editorial note'} onSubmit={e=>{e.preventDefault();commit();}}>
 <button type="button" className="close" aria-label={fr?'Fermer':'Close'} onClick={close}>×</button>
 <h2>{fr?'Note éditoriale':'Editorial note'}{draft.number?' '+draft.number:''}</h2>
 <p>{fr?'Texte libre ; une citation n’est pas une source bibliographique vérifiée.':'Free text; a citation is not a verified bibliographic source.'}</p>
 <label>{fr?'Type':'Type'}<select disabled={!canEdit} value={draft.kind} onChange={e=>setDraft({...draft,kind:e.target.value as EditorialNote['kind']})}><option value="note">{fr?'Note explicative':'Explanatory note'}</option><option value="citation">{fr?'Citation manuelle':'Manual citation'}</option></select></label>
 <label>{fr?'Texte':'Text'}<textarea ref={field} readOnly={!canEdit} value={draft.body} maxLength={MAX_NOTE_TEXT} onChange={e=>setDraft({...draft,body:e.target.value})}/></label>
 <small>{draft.body.length}/{MAX_NOTE_TEXT} · {fr?'Une seule ligne':'One line only'}</small>
 {error&&<p role="alert">{error}</p>}
 <div className="actions"><button type="button" onClick={close}>{fr?'Fermer':'Close'}</button>{canEdit&&draft.position!==null&&<button type="button" onClick={()=>commit(true)}>{fr?'Supprimer':'Delete'}</button>}{canEdit&&<button type="submit" disabled={!draft.body.trim()}>{fr?'Appliquer':'Apply'}</button>}</div>
 </form></div>,document.body)}
 </div>;
}
