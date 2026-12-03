'use client';
import {useEffect,useRef} from 'react';
import type {ResourceKind} from './EditorRibbon';
import BookMediaRegistry from './BookMediaRegistry';
import BookSourceFiles from './BookSourceFiles';
import SnapshotsPanel from './SnapshotsPanel';
import AppIcon from './AppIcon';
import {useAppPreferences} from './AppPreferences';

/** A bounded workspace replaces only the central document viewport; no navigation or new editor instance. */
export default function StudioResourcePanel({kind,bookId,editable,canCreateNow,blocked,onActivityChange,onClose,onManageVersions}:{kind:ResourceKind;bookId:string;editable:boolean;canCreateNow:()=>boolean;blocked:boolean;onActivityChange:(blocked:boolean)=>void;onClose:()=>void;onManageVersions:()=>void}){
 const {locale}=useAppPreferences(),fr=locale==='fr';
 const closeRef=useRef<HTMLButtonElement>(null);
 useEffect(()=>{closeRef.current?.focus();},[]);
 const heading=kind==='media'?(fr?'Illustrations':'Illustrations'):kind==='sources'?(fr?'Fichiers sources':'Source files'):(fr?'Versions, exports et prépublication':'Versions, exports and publication checks');
 return <section className="studio-resource-panel" role="region" aria-label={heading}>
  <header className="studio-resource-header"><div><strong>{heading}</strong><small>{fr?'Outils de l’ouvrage · manuscrit enregistré':'Book tools · saved manuscript'}</small></div>
   <button ref={closeRef} type="button" className="button small secondary" disabled={blocked} onClick={onClose}><AppIcon name="arrowLeft" size={16}/>{fr?'Retour à la rédaction':'Back to writing'}</button>
  </header>
  <div className="studio-resource-body">
   {kind==='media'?<BookMediaRegistry bookId={bookId} editable={editable} autoOpen onActivityChange={onActivityChange}/>:
    kind==='sources'?<BookSourceFiles bookId={bookId} editable={editable} onActivityChange={onActivityChange}/>:
    <><SnapshotsPanel bookId={bookId} editable={editable} allowRestore={false} canCreateNow={canCreateNow} onActivityChange={onActivityChange}/>
    {editable&&<div className="studio-resource-note"><p>{fr?'La restauration de l’ouvrage ou d’une édition se fait depuis sa fiche pour éviter de remplacer le chapitre ouvert.':'Book or edition restoration stays on the overview to avoid replacing the open chapter.'}</p><button className="text-button" type="button" disabled={blocked} onClick={onManageVersions}>{fr?'Gérer les restaurations':'Manage restorations'}</button></div>}</>}
  </div>
 </section>;
}
