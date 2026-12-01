'use client';
import {useEffect,useState} from 'react';
import AppIcon from './AppIcon';
import {useAppPreferences} from './AppPreferences';
export default function ChapterPagePreview({bookId,chapterId,revision,onCount,onClose}:{bookId:string;chapterId:string;revision:number;onCount:(n:number|null)=>void;onClose:()=>void}){
 const {locale}=useAppPreferences(),fr=locale==='fr';
 const [result,setResult]=useState<{url:string;pages:number}|null>(null);
 const [error,setError]=useState(false);
 useEffect(()=>{
  const controller=new AbortController();let url:string|null=null;
  setResult(null);setError(false);onCount(null);
  (async()=>{
   try{
    const res=await fetch('/api/v1/books/'+encodeURIComponent(bookId)+'/chapters/'+encodeURIComponent(chapterId)+'/preview?revision='+revision,{signal:controller.signal,cache:'no-store'});
    const pages=Number(res.headers.get('X-BookStudio-Pages'));
    if(!res.ok||!res.headers.get('content-type')?.startsWith('application/pdf')||res.headers.get('X-BookStudio-Revision')!==String(revision)||!Number.isSafeInteger(pages)||pages<1)throw Error('PREVIEW_FAILED');
    const blob=await res.blob();if(controller.signal.aborted)return;
    url=URL.createObjectURL(blob);setResult({url,pages});onCount(pages);
   }catch{if(!controller.signal.aborted)setError(true);}
  })();
  return ()=>{controller.abort();if(url)URL.revokeObjectURL(url);onCount(null);};
 },[bookId,chapterId,revision,onCount]);
 return <section className="studio-page-preview" aria-label={fr?'Aperçu paginé A4':'A4 page preview'}>
  <header><strong>{fr?'Aperçu PDF A4':'A4 PDF preview'} · {fr?'Révision':'Revision'} {revision}</strong>
   <span role="status">{result?(result.pages+(fr?' pages':' pages')):error?(fr?'Aperçu indisponible':'Preview unavailable'):(fr?'Calcul des pages…':'Calculating pages…')}</span>
   {result&&<a className="studio-mini-action" href={result.url} download="chapter-preview.pdf" title={fr?'Télécharger le PDF':'Download PDF'} aria-label={fr?'Télécharger le PDF':'Download PDF'}><AppIcon name="download"/></a>}
   <button type="button" className="studio-mini-action" onClick={onClose} title={fr?'Revenir à l’édition':'Return to editing'} aria-label={fr?'Revenir à l’édition':'Return to editing'}><AppIcon name="x"/></button>
  </header>
  {result?<><iframe src={result.url} title={fr?'Pages du chapitre':'Chapter pages'}/><p className="preview-mobile-note">{fr?'Si votre navigateur ne présente pas les pages, téléchargez le PDF.':'If your browser does not show the pages, download the PDF.'}</p></>:<p>{error?(fr?'Impossible de produire cet aperçu. Réessayez après avoir enregistré le chapitre.':'Unable to generate preview. Try again after saving the chapter.'):(fr?'Calcul sur le serveur de la révision enregistrée, sans modifier le manuscrit.':'Rendering the saved revision without changing the manuscript.')}</p>}
 </section>;
}
