'use client';

import {useCallback,useEffect,useState} from 'react';
import type {PreflightReport,PreflightWarningCode} from '@bookstudio/domain';
import type {PdfPreflightReport} from '@/lib/pdf-export';
import {useRouter} from 'next/navigation';
import ActionMenu from './ActionMenu';
import AppIcon from './AppIcon';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
import {explainActionError,type Operation} from '@/lib/notification-copy';

type Version={id:string;name:string;createdAt:string;chapterCount:number;integrityHash:string;editionNumber?:number|null};
type Chapter={id:string;revision:number};
type ExportFormat='pdf'|'docx'|'md';
const exportText={
  fr:{
    sending:'Préparation et téléchargement du fichier…',
    error:'Exportation interrompue. Réessayez ou utilisez le format Word.',
    unsupported:'Un caractère rare n’est pas couvert par les polices PDF disponibles. Le fichier Word conserve ce texte.',
    large:'Ce livre dépasse la taille maximale de ce format.',
    corrupt:'Cette version du livre est incomplète ou son intégrité ne peut pas être vérifiée.',
    wrongFile:'Le serveur n’a pas retourné le document demandé.',
    success:'Fichier préparé. Vérifiez le dossier Téléchargements.'
  },
  en:{
    sending:'Preparing and downloading the file…',
    error:'Export failed. Please retry or use Word format.',
    unsupported:'A rare character is not covered by the available PDF fonts. The Word file preserves it.',
    large:'This book exceeds the file size limit.',
    corrupt:'This saved version is incomplete or its integrity cannot be verified.',
    wrongFile:'The server returned an unexpected file.',
    success:'Your file is ready. Check Downloads.'
  }
} as const;

export default function SnapshotsPanel({bookId,editable,allowRestore=true,canCreateNow,onActivityChange}:{bookId:string;editable:boolean;allowRestore?:boolean;canCreateNow?:()=>boolean;onActivityChange?:(blocked:boolean)=>void}){
  const {t,locale}=useAppPreferences();
  const e=exportText[locale];
  const {notify}=useToast();
  function report(operation:Operation,title:string,status:number,body?:{error?:string;codepoints?:string;chapterNumber?:number|null}){
    const detail=explainActionError({locale,operation,status,code:body?.error,
      codepoints:body?.codepoints,chapterNumber:body?.chapterNumber});
    setError(detail);setMessage('');
    notify({tone:'error',title,detail,key:operation+'|'+title+'|'+status+'|'+String(body?.error)});
  }
  const [versions,setVersions]=useState<Version[]>([]);
  const [name,setName]=useState('');
  const [busy,setBusy]=useState(false);
  useEffect(()=>{onActivityChange?.(busy);return ()=>onActivityChange?.(false);},[busy,onActivityChange]);
  const [pendingRestore,setPendingRestore]=useState<Version|null>(null);
  const [pendingFork,setPendingFork]=useState<Version|null>(null);
  const [message,setMessage]=useState('');
  const [preflight,setPreflight]=useState<{version:Version;report:PreflightReport}|null>(null);
  const [pdfPreflight,setPdfPreflight]=useState<{version:Version;report:PdfPreflightReport}|null>(null);
  const fr=locale==='fr';
  const warningNames:Record<PreflightWarningCode,string>=fr?{EMPTY_CHAPTER:'Chapitre sans texte',TABLE_WITHOUT_CAPTION:'Tableaux sans légende numérotée',EMPTY_TABLE_CAPTION:'Légendes de tableau vides',ORPHAN_TABLE_CAPTION:'Légendes de tableau orphelines',EMPTY_EQUATION:'Équations vides'}:{EMPTY_CHAPTER:'Chapter without text',TABLE_WITHOUT_CAPTION:'Tables without numbered captions',EMPTY_TABLE_CAPTION:'Empty table captions',ORPHAN_TABLE_CAPTION:'Orphan table captions',EMPTY_EQUATION:'Empty equations'};
  const [error,setError]=useState('');
  const router=useRouter();
  const refresh=useCallback(async()=>{
    const response=await fetch('/api/v1/books/'+bookId+'/snapshots',{cache:'no-store'});
    if(!response.ok)throw new Error(t('snapshot.unavailable'));
    const payload=await response.json();
    setVersions(payload.snapshots);
  },[bookId]);
  useEffect(()=>{refresh().catch(()=>report('snapshot-list',t('snapshot.loadError'),503));},[refresh]);
  useEffect(()=>{
    if((!pendingRestore&&!pendingFork)||busy)return;
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape'){
      setPendingRestore(null);setPendingFork(null);
    }};
    document.addEventListener('keydown',escape);
    return ()=>document.removeEventListener('keydown',escape);
  },[pendingRestore,pendingFork,busy]);


  async function create(event:React.FormEvent){
    event.preventDefault();
    if(!editable||!name.trim()||busy)return;
    if(canCreateNow&&!canCreateNow()){report('snapshot-create',t('snapshot.createError'),409);return;}
    setBusy(true);setError('');setMessage('');
    try{
      const response=await fetch('/api/v1/books/'+bookId+'/snapshots',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({name:name.trim()})
      });
      const payload=await response.json();
      if(!response.ok){report('snapshot-create',t('snapshot.createError'),response.status,payload);return;}
      setName('');setMessage(t('snapshot.created'));
      notify({tone:'success',title:locale==='fr'?'Version enregistrée':'Version saved',
        detail:locale==='fr'?'« '+name.trim()+' » est désormais disponible dans Versions & historique.':
          '“'+name.trim()+'” is now available in Version history.'});
      await refresh();
    }catch{report('snapshot-create',t('snapshot.createError'),0);}
    finally{setBusy(false);}
  }

  async function runPreflight(version:Version){
    if(busy)return;
    setBusy(true);setError('');setMessage('');setPreflight(null);setPdfPreflight(null);
    try{
      const response=await fetch('/api/v1/books/'+bookId+'/snapshots/'+version.id+'/export?format=preflight',{credentials:'same-origin',cache:'no-store'});
      if(!response.ok)throw Error(String(response.status));
      const payload=await response.json() as {report?:PreflightReport};
      if(payload.report?.scope!=='editorial-structure')throw Error('INVALID_REPORT');
      setPreflight({version,report:payload.report});
      setMessage(fr?'Contrôle éditorial terminé pour « '+version.name+' ».':'Editorial checks completed for “'+version.name+'”.');
    }catch(error){
      const code=error instanceof Error?error.message:'';
      const detail=code==='409'?e.corrupt:code==='413'?e.large:code==='404'||code==='401'?(fr?'Cette version n’est plus accessible.':'This version is no longer accessible.'):(fr?'Impossible de contrôler cette version. Réessayez.':'Could not check this version. Please retry.');
      setError(detail);
      notify({tone:'error',title:fr?'Contrôle éditorial interrompu':'Editorial check interrupted',detail});
    }finally{setBusy(false);}
  }

  async function runPdfPreflight(version:Version){
    if(busy)return;
    setBusy(true);setError('');setMessage(fr?'Génération PDF de contrôle…':'Generating PDF for checks…');setPdfPreflight(null);setPreflight(null);
    try{
      const response=await fetch('/api/v1/books/'+bookId+'/snapshots/'+version.id+'/export?format=pdf-preflight',{credentials:'same-origin',cache:'no-store'});
      const payload=await response.json().catch(()=>({})) as {report?:PdfPreflightReport;error?:string;codepoints?:string;chapterNumber?:number|null};
      if(!response.ok){
        if(payload.error==='PDF_PREFLIGHT_LIMIT'){
          const detail=fr?'Le prévol synchrone est limité à 100 chapitres, 1 Mio de texte et 4 Mio de contenu JSON. Aucun résultat de rendu ; les limites de l’export normal restent inchangées.':'Synchronous checks are limited to 100 chapters, 1 MiB of text and 4 MiB of JSON content. No rendering result; normal export limits are unchanged.';
          setMessage('');setError(detail);notify({tone:'warning',title:fr?'Prévol PDF non exécuté':'PDF check not run',detail});return;
        }
        report('pdf',fr?'Prévol PDF interrompu':'PDF check interrupted',response.status,payload);return;
      }
      const result=payload.report;
      if(result?.scope!=='reading-pdf'||!Number.isSafeInteger(result.pageCount)||result.pageCount<1||!Number.isSafeInteger(result.byteLength)||result.byteLength<5)throw Error('INVALID_REPORT');
      setPdfPreflight({version,report:result});
      setMessage(fr?'Génération PDF de contrôle réussie.':'PDF check generation succeeded.');
    }catch{report('pdf',fr?'Prévol PDF interrompu':'PDF check interrupted',0);}
    finally{setBusy(false);}
  }

  async function download(version:Version,format:ExportFormat){
    if(busy)return;
    setBusy(true);setError('');setMessage(e.sending);
    try{
      const url='/api/v1/books/'+bookId+'/snapshots/'+version.id+'/export?format='+format;
      const response=await fetch(url,{credentials:'same-origin',cache:'no-store'});
      if(!response.ok){
        const payload=await response.json().catch(()=>({})) as {error?:string;codepoints?:string;chapterNumber?:number|null};
        report(format==='pdf'?'pdf':format==='docx'?'docx':'markdown',
          (locale==='fr'?'Export ':'Export ')+format.toUpperCase()+
            (locale==='fr'?' impossible : « ':' failed: “')+version.name+(locale==='fr'?' »':'”'),
          response.status,payload);
        return;
      }
      const expected=format==='pdf'?'application/pdf':format==='docx'?
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document':'text/markdown';
      if(!response.headers.get('content-type')?.startsWith(expected)){
        report(format==='pdf'?'pdf':format==='docx'?'docx':'markdown',
          locale==='fr'?'Fichier exporté invalide':'Invalid exported file',502);return;
      }
      const blob=await response.blob();
      if(blob.size===0){report(format==='pdf'?'pdf':format==='docx'?'docx':'markdown',
        locale==='fr'?'Document exporté vide':'Exported document is empty',502);return;}
      const objectUrl=URL.createObjectURL(blob);
      try{
        const anchor=document.createElement('a');
        anchor.href=objectUrl;
        anchor.download='bookstudio-'+version.id+'.'+format;
        anchor.hidden=true;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setMessage(e.success);
        notify({tone:'success',title:'Export '+format.toUpperCase()+
          (locale==='fr'?' préparé':' ready'),
          detail:locale==='fr'?'Le navigateur a reçu le téléchargement de « '+version.name+' ». Vérifiez le dossier Téléchargements.':
            'Your browser received the download for “'+version.name+'”. Check Downloads.'});
      }finally{
        // Some mobile browsers read blob URLs shortly after the click.
        window.setTimeout(()=>URL.revokeObjectURL(objectUrl),30000);
      }
    }catch{
      report(format==='pdf'?'pdf':format==='docx'?'docx':'markdown',
        locale==='fr'?'Téléchargement interrompu':'Download interrupted',0);
    }finally{setBusy(false);}
  }

  async function restore(version:Version){
    if(!editable||!allowRestore||busy)return;
    setBusy(true);setError('');setMessage('');
    try{
      const current=await fetch('/api/v1/books/'+bookId+'/chapters',{cache:'no-store'});
      if(!current.ok){report('snapshot-restore',t('snapshot.verifyError'),current.status);return;}
      const manifest=await current.json();
      const expectedRevisions:Record<string,number>={};
      for(const chapter of manifest.chapters as Chapter[])expectedRevisions[chapter.id]=chapter.revision;
      const response=await fetch('/api/v1/books/'+bookId+'/snapshots/'+version.id+'/restore',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({confirm:'RESTORE',expectedRevisions})
      });
      const payload=await response.json();
      if(!response.ok){report('snapshot-restore',t('snapshot.restoreError'),response.status,payload);return;}
      setPendingRestore(null);
      setMessage(t('snapshot.restored',{count:payload.restored}));
      notify({tone:'success',title:locale==='fr'?'Version restaurée':'Version restored',
        detail:locale==='fr'?'« '+version.name+' » a restauré '+payload.restored+' chapitre(s). L’historique existant est conservé.':
          '“'+version.name+'” restored '+payload.restored+' chapter(s); earlier versions remain available.'});
      router.refresh();
    }catch{report('snapshot-restore',t('snapshot.restoreInterrupted'),0);}
    finally{setBusy(false);}
  }


  async function restoreAsEdition(version:Version){
    if(!editable||!allowRestore||busy)return;
    setBusy(true);setError('');setMessage('');
    const fr=locale==='fr';
    try{
      // Fresh preconditions on every confirmation: do not trust a stale card.
      const inventory=await fetch('/api/v1/books/'+bookId+'/editions',
        {cache:'no-store'});
      const latest=await inventory.json().catch(()=>null) as
        {currentEditionId?:string;expectedUpdatedAt?:string;error?:string}|null;
      if(!inventory.ok||!latest?.currentEditionId||!latest.expectedUpdatedAt)
        throw new Error('EDITION_LIST_UNAVAILABLE');
      const response=await fetch('/api/v1/books/'+bookId+'/snapshots/'+
        version.id+'/restore-as-edition',{
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({confirm:'RESTORE_SNAPSHOT_AS_NEW_EDITION',
            expectedEditionId:latest.currentEditionId,
            expectedUpdatedAt:latest.expectedUpdatedAt})
        });
      const result=await response.json().catch(()=>({})) as
        {error?:string;edition?:{id:string;number:number;chapterCount:number}};
      if(!response.ok){
        const detail=response.status===409?
          (fr?'La version a changé ou le snapshot est incohérent. Actualisez et vérifiez vos sauvegardes.':
            'The book changed or snapshot integrity failed. Refresh and check saved versions.'):
          response.status===422?
          (fr?'Le snapshot dépasse 500 chapitres ou 20 Mio. Une restauration asynchrone sera nécessaire.':
            'The snapshot exceeds 500 chapters or 20 MiB; an asynchronous recovery is required.'):
          response.status===404?
          (fr?'Ce snapshot ou cet ouvrage n’est plus accessible.':
            'This snapshot or book is no longer accessible.'):
          (fr?'Impossible de créer l’édition depuis ce snapshot. Aucun chapitre existant n’a été remplacé.':
            'Could not create an edition from this snapshot. No existing chapter was replaced.');
        setError(detail);
        notify({tone:response.status===409?'warning':'error',
          title:fr?'Restauration non effectuée':'Snapshot restoration not performed',
          detail});
        return;
      }
      const number=result.edition?.number;
      setPendingFork(null);
      const detail=fr?
        '« '+version.name+' » a créé l’édition '+number+
        ' sans toucher aux éditions ni aux sauvegardes précédentes.':
        '“'+version.name+'” created edition '+number+
        ' without changing any prior editions or snapshots.';
      setMessage(detail);
      notify({tone:'success',title:fr?'Nouvelle édition restaurée':'New edition restored',
        detail});
      await refresh();
      window.dispatchEvent(new Event('bookstudio-editions-updated'));
      router.refresh();
    }catch{
      const detail=locale==='fr'?
        'Connexion interrompue. Vérifiez la liste des éditions avant toute nouvelle tentative.':
        'Connection interrupted. Check the editions list before retrying.';
      setError(detail);
      notify({tone:'error',title:locale==='fr'?'Restauration interrompue':'Restore interrupted',detail});
    }finally{setBusy(false);}
  }

  return <section id="book-versions" className="versions-section" aria-label={t('book.versions')}>
    <div className="section-header"><h2><AppIcon name="history"/>{t('book.versions')}</h2>
      <span>{t('snapshot.count',{count:versions.length})}</span>
    </div>
    <p className="versions-help">{t('snapshot.intro')}</p>
    {editable&&<form className="versions-create" onSubmit={create}>
      <label htmlFor="snapshot-name" className="sr-only">{t('snapshot.name')}</label>
      <input id="snapshot-name" required minLength={2} maxLength={140} value={name}
        onChange={event=>setName(event.target.value)} placeholder={t('snapshot.placeholder')}/>
      <button className="button small" type="submit" disabled={busy||(!!canCreateNow&&!canCreateNow())}>{busy?t('snapshot.creating'):'＋ '+t('snapshot.create')}</button>
    </form>}
    {error&&<div className="form-error" role="alert">{error}</div>}
    {message&&<p role="status" className="versions-success">{message}</p>}
    {pdfPreflight&&<section className="snapshot-preflight" aria-label={fr?'Prévol PDF':'PDF check'}>
      <div className="snapshot-preflight-header"><h3>{fr?'Prévol PDF':'PDF check'} · {pdfPreflight.version.name}</h3>
        <button type="button" className="text-button" onClick={()=>setPdfPreflight(null)} aria-label={fr?'Fermer le rapport PDF':'Close PDF report'}>{t('common.close')}</button></div>
      <p>{fr?'Génération de lecture réussie':'Reading PDF generated successfully'}</p>
      <p><strong>{pdfPreflight.report.pageCount.toLocaleString(locale==='fr'?'fr-FR':'en-US')}</strong> {fr?'page(s) réelle(s)':'actual page(s)'} · <strong>{pdfPreflight.report.byteLength.toLocaleString(locale==='fr'?'fr-FR':'en-US')}</strong> {fr?'octets générés':'generated bytes'}</p>
      <small>{fr?'Moteur PDF de lecture exécuté sur la version figée et le titre actuel du livre. Aucun fichier conservé ni téléchargé. Ne certifie pas le rendu visuel, le PDF/X, l’impression ou la qualité scientifique.':'The reading PDF engine ran on the saved snapshot and current book title. No file retained or downloaded. Does not certify visual layout, PDF/X, print or scientific quality.'}</small>
    </section>}
    {preflight&&<section className="snapshot-preflight" aria-label={fr?'Contrôle éditorial':'Editorial checks'}>
      <div className="snapshot-preflight-header"><h3>{fr?'Contrôle éditorial':'Editorial checks'} · {preflight.version.name}</h3>
        <button type="button" className="text-button" onClick={()=>setPreflight(null)} aria-label={fr?'Fermer le rapport':'Close report'}>{t('common.close')}</button></div>
      <p>{fr?`${preflight.report.chapterCount} chapitre(s) vérifié(s) · ${preflight.report.affectedChapters} concerné(s) · ${preflight.report.warningCount} avertissement(s)`:`${preflight.report.chapterCount} chapter(s) checked · ${preflight.report.affectedChapters} affected · ${preflight.report.warningCount} warning(s)`}</p>
      {preflight.report.warningCount===0?<p>{fr?'Aucune anomalie parmi les cinq contrôles effectués.':'No issues among the five checks performed.'}</p>:
        <ul className="snapshot-preflight-totals">{(Object.keys(preflight.report.totals) as PreflightWarningCode[]).filter(code=>preflight.report.totals[code]>0).map(code=><li key={code}>{warningNames[code]} : <strong>{preflight.report.totals[code]}</strong></li>)}</ul>}
      {preflight.report.chapters.map(chapter=><details key={chapter.number}><summary>{fr?'Chapitre':'Chapter'} {chapter.number} — {chapter.title}</summary><ul>{chapter.warnings.map(w=><li key={w.code}>{warningNames[w.code]} : {w.count}</li>)}</ul></details>)}
      <small>{fr?'Contrôle de la version figée uniquement. Avertissements non bloquants ; ne valide ni la mise en page PDF, ni les images, ni les citations, ni la qualité scientifique.':'Checks the saved snapshot only. Non-blocking warnings; does not certify PDF layout, images, citations or scientific quality.'}</small>
    </section>}
    <div className="versions-list">
      {versions.length===0?<p className="versions-empty">{t('snapshot.none')}</p>:
        versions.map(version=><div className="version-row" key={version.id}>
          <div className="version-icon" aria-hidden="true">↺</div>
          <div className="version-details"><strong>{version.name}</strong>
            <small>{new Date(version.createdAt).toLocaleString(locale==='fr'?'fr-FR':'en-US')} · {t('snapshot.details',{count:version.chapterCount,hash:version.integrityHash.slice(0,10)})}
             {version.editionNumber!=null?' · '+(locale==='fr'?'Édition ':'Edition ')+version.editionNumber:''}</small>
          </div>
          <ActionMenu label={t('snapshot.for',{name:version.name})} disabled={busy} actions={[
            {label:fr?'Contrôler avant publication':'Check before publication',onSelect:()=>{void runPreflight(version);}},
            {label:fr?'Vérifier la génération PDF':'Check PDF generation',onSelect:()=>{void runPdfPreflight(version);}},
            {label:t('snapshot.exportPdf'),onSelect:()=>{void download(version,'pdf');},group:t('snapshot.export')},
            {label:t('snapshot.exportDocx'),onSelect:()=>{void download(version,'docx');}},
            {label:t('snapshot.exportMarkdown'),onSelect:()=>{void download(version,'md');}},
            ...(editable&&allowRestore?[{label:locale==='fr'?'Restaurer dans une nouvelle édition':'Restore into a new edition',
              separatorBefore:true,onSelect:()=>{setError('');setPendingFork(version);}},
              {label:t('snapshot.restore'),onSelect:()=>{setError('');setPendingRestore(version);}}]:[])
          ]}/>
        </div>)}
    </div>

    {pendingFork&&<div className="modal-backdrop" onMouseDown={event=>{
      if(event.currentTarget===event.target&&!busy)setPendingFork(null);
    }}>
      <div className="modal" role="dialog" aria-modal="true"
        aria-label={locale==='fr'?'Restaurer le snapshot dans une nouvelle édition':
          'Restore snapshot into a new edition'}>
        <button className="close" type="button" disabled={busy}
          aria-label={t('common.close')} onClick={()=>setPendingFork(null)}>×</button>
        <div className="eyebrow">{locale==='fr'?'Restauration sans écrasement':
          'Non-destructive restoration'}</div>
        <h2>{locale==='fr'?'Créer une édition depuis « '+pendingFork.name+' » ?':
          'Create an edition from “'+pendingFork.name+'”?'}</h2>
        <p>{locale==='fr'?
          'Cette opération copie les chapitres et textes EXACTEMENT enregistrés dans ce snapshot, même s’il provient d’une ancienne édition. Une nouvelle édition devient courante et le statut revient à Brouillon. Les éditions, révisions, commentaires et versions précédentes ne sont jamais écrasés. Les commentaires, imports et sources ne sont pas recopiés.':
          'This copies the chapters and text saved in this snapshot, even from an older edition. A new edition becomes current and the book returns to Draft. Earlier editions, revisions, comments and snapshots are preserved. Comments, imports and source files are not copied.'}</p>
        {error&&<p className="form-error" role="alert">{error}</p>}
        <button className="button full" type="button" disabled={busy}
          onClick={()=>void restoreAsEdition(pendingFork)}>
          {busy?(locale==='fr'?'Restauration en cours…':'Restoring…'):
            (locale==='fr'?'Confirmer : créer une nouvelle édition':
              'Confirm: create new edition')}
        </button>
        <button className="text-button" type="button" disabled={busy}
          onClick={()=>setPendingFork(null)}>{t('common.cancel')}</button>
      </div>
    </div>}
    {pendingRestore&&<div className="modal-backdrop" onMouseDown={event=>{if(event.currentTarget===event.target&&!busy)setPendingRestore(null);}}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={t('snapshot.dialog')}>
        <button className="close" type="button" disabled={busy} aria-label={t('common.close')} onClick={()=>setPendingRestore(null)}>×</button>
        <div className="eyebrow">{t('snapshot.eyebrow')}</div>
        <h2>{t('snapshot.question',{name:pendingRestore.name})}</h2>
        <p>{t('snapshot.desc')}</p>
        {error&&<p className="form-error" role="alert">{error}</p>}
        <button className="button full" type="button" disabled={busy} onClick={()=>void restore(pendingRestore)}>
          {t(busy?'snapshot.restoring':'snapshot.confirm')}
        </button>
        <button className="text-button" type="button" disabled={busy} onClick={()=>setPendingRestore(null)}>{t('common.cancel')}</button>
      </div>
    </div>}
  </section>;
}
