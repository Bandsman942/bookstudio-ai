'use client';
import {useEffect,useState} from 'react';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
type Media={id:string;name:string;size:number;mediaType:string;generation:string;revision:number;title:string|null;altText:string|null;credit:string|null;scanStatus:string;insertable:false};
const copy={
 fr:{heading:'Illustrations — registre éditorial',open:'Consulter les illustrations',refresh:'Actualiser',next:'Page suivante',first:'Première page',close:'Fermer',loading:'Chargement…',empty:'Aucune illustration confirmée sur cette page.',help:'Ajoutez des images PNG, JPEG ou WebP via Fichiers sources. Le registre présente uniquement les métadonnées confirmées, sans aperçu ni accès au binaire.',blocked:'Insertion et export des illustrations désactivés : intégrité et sécurité du rendu à valider.',title:'Titre éditorial',alt:'Texte alternatif',credit:'Crédit / attribution',edit:'Modifier les métadonnées',save:'Enregistrer',cancel:'Annuler',saved:'Métadonnées enregistrées',error:'Registre des illustrations indisponible.',conflict:'Les métadonnées ou la génération du fichier ont changé. Actualisez avant de modifier.',rejected:'Fichier rejeté : modification interdite.',invalid:'Métadonnées invalides ou trop longues.',noAlt:'Texte alternatif absent',noTitle:'Sans titre',status:{UNSCANNED:'Non analysé',QUEUED:'En attente',SCANNING:'Analyse en cours',SCAN_PENDING_PROMOTION:'Promotion en attente',SCANNED_CLEAN:'Analyse sans détection',REJECTED:'Rejeté',SCAN_UNAVAILABLE:'Analyse indisponible'}},
 en:{heading:'Illustrations — editorial registry',open:'View illustrations',refresh:'Refresh',next:'Next page',first:'First page',close:'Close',loading:'Loading…',empty:'No confirmed illustrations on this page.',help:'Add PNG, JPEG or WebP images through Source files. This registry shows confirmed metadata only, without previews or binary access.',blocked:'Illustration insertion and export disabled pending rendering integrity and security checks.',title:'Editorial title',alt:'Alternative text',credit:'Credit / attribution',edit:'Edit metadata',save:'Save',cancel:'Cancel',saved:'Metadata saved',error:'Illustration registry unavailable.',conflict:'Metadata or file generation changed. Refresh before editing.',rejected:'Rejected file: editing disabled.',invalid:'Invalid or oversized metadata.',noAlt:'Alternative text missing',noTitle:'Untitled',status:{UNSCANNED:'Not scanned',QUEUED:'Queued',SCANNING:'Scanning',SCAN_PENDING_PROMOTION:'Promotion pending',SCANNED_CLEAN:'Scan found no detection',REJECTED:'Rejected',SCAN_UNAVAILABLE:'Scan unavailable'}}
} as const;
export default function BookMediaRegistry({bookId,editable,autoOpen=false,onActivityChange}:{bookId:string;editable:boolean;autoOpen?:boolean;onActivityChange?:(blocked:boolean)=>void}){
 const {locale}=useAppPreferences(),t=copy[locale],{notify}=useToast();
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[items,setItems]=useState<Media[]>([]),[after,setAfter]=useState<string|null>(null),[next,setNext]=useState<string|null>(null),[error,setError]=useState('');
 const [draft,setDraft]=useState<{item:Media;title:string;altText:string;credit:string}|null>(null);
 useEffect(()=>{onActivityChange?.(busy||!!draft);return ()=>onActivityChange?.(false);},[busy,draft,onActivityChange]);
 const endpoint='/api/v1/books/'+bookId+'/media';
 async function load(cursor:string|null){
  if(busy)return;setOpen(true);setBusy(true);setError('');setDraft(null);setItems([]);setNext(null);setAfter(cursor);
  try{
   const r=await fetch(endpoint+(cursor?'?after='+encodeURIComponent(cursor):''),{cache:'no-store'});
   const data=await r.json() as {items?:Media[];nextAfter?:string|null;mode?:string};
   if(!r.ok||data.mode!=='metadata-only'||!Array.isArray(data.items))throw Error();
   setItems(data.items);setNext(data.nextAfter??null);
  }catch{setError(t.error);notify({tone:'error',title:t.error,detail:locale==='fr'?'Impossible de charger ou enregistrer les métadonnées de cet ouvrage. Réessayez.':'Could not load or save this book’s media metadata. Please retry.'});}finally{setBusy(false);}
 }
 useEffect(()=>{if(autoOpen)void load(null);},[bookId,autoOpen]);
 async function save(event:React.FormEvent){
  event.preventDefault();if(!draft||busy||!editable)return;
  setBusy(true);setError('');
  try{
   const r=await fetch(endpoint,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:draft.item.id,generation:draft.item.generation,revision:draft.item.revision,title:draft.title,altText:draft.altText,credit:draft.credit})});
   const data=await r.json().catch(()=>({}));
   if(!r.ok||data.ok!==true){
    const detail=r.status===409?t.conflict:r.status===423?t.rejected:r.status===400||r.status===413?t.invalid:t.error;
    setError(detail);notify({tone:'error',title:locale==='fr'?'Illustration non modifiée':'Illustration not updated',detail});return;
   }
   setItems(old=>old.map(item=>item.id===draft.item.id?{...item,revision:data.revision,title:draft.title.trim()||null,altText:draft.altText.trim()||null,credit:draft.credit.trim()||null}:item));
   setDraft(null);notify({tone:'success',title:t.saved,detail:locale==='fr'?'Titre, texte alternatif et crédit enregistrés pour « '+draft.item.name+' ».':'Title, alternative text and credit saved for “'+draft.item.name+'”.'});
  }catch{setError(t.error);notify({tone:'error',title:t.error,detail:locale==='fr'?'Impossible de charger ou enregistrer les métadonnées de cet ouvrage. Réessayez.':'Could not load or save this book’s media metadata. Please retry.'});}finally{setBusy(false);}
 }
 return <section className="source-files media-registry" aria-label={t.heading} id="book-media">
  <div className="section-header"><h2>{t.heading}</h2><button type="button" className="text-button" disabled={busy||!!draft} onClick={()=>{if(open){setOpen(false);setDraft(null);setItems([]);setError('');setNext(null);}else void load(null);}}>{open?t.close:t.open}</button></div>
  <p className="source-note">{t.help}</p>
  {open&&<>
   <p className="source-note source-scan-strict">{t.blocked}</p>
   <div className="media-registry-actions"><button type="button" className="text-button" disabled={busy||!!draft} onClick={()=>void load(after)}>{t.refresh}</button>{after&&<button type="button" className="text-button" disabled={busy||!!draft} onClick={()=>void load(null)}>{t.first}</button>}{next&&<button type="button" className="text-button" disabled={busy||!!draft} onClick={()=>void load(next)}>{t.next}</button>}</div>
   {error&&<p role="alert" className="form-error">{error}</p>}
   {busy&&<p role="status" className="source-note">{t.loading}</p>}
   {!busy&&!error&&!items.length&&<p className="source-note">{t.empty}</p>}
   <ul className="media-registry-list">{items.map(item=><li key={item.id}>
    <div><strong>{item.title||t.noTitle}</strong><small>{item.name} · {item.mediaType} · {item.size.toLocaleString(locale==='fr'?'fr-FR':'en-US')} B</small>
    <small>{t.status[item.scanStatus as keyof typeof t.status]??t.status.SCAN_UNAVAILABLE}</small>
    <small>{item.altText?t.alt+' : '+item.altText:t.noAlt}{item.credit?' · '+t.credit+' : '+item.credit:''}</small></div>
    {editable&&item.scanStatus!=='REJECTED'&&<button type="button" className="text-button" disabled={busy||!!draft} onClick={()=>{setError('');setDraft({item,title:item.title??'',altText:item.altText??'',credit:item.credit??''});}}>{t.edit}</button>}
    {draft?.item.id===item.id&&<form className="media-metadata-form" onSubmit={save}>
     <label>{t.title}<input maxLength={180} value={draft.title} disabled={busy} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
     <label>{t.alt}<input maxLength={500} value={draft.altText} disabled={busy} onChange={e=>setDraft({...draft,altText:e.target.value})}/></label>
     <label>{t.credit}<input maxLength={300} value={draft.credit} disabled={busy} onChange={e=>setDraft({...draft,credit:e.target.value})}/></label>
     <div className="media-registry-actions"><button className="button small" type="submit" disabled={busy}>{t.save}</button><button className="text-button" type="button" disabled={busy} onClick={()=>setDraft(null)}>{t.cancel}</button></div>
    </form>}
   </li>)}</ul>
  </>}
 </section>;
}
