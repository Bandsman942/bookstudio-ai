'use client';
import {useEffect,useRef,useState} from 'react';
import {useAppPreferences} from './AppPreferences';
import {literalSearchPattern,type SavedOccurrence} from '@/lib/book-search-occurrences';
export type BookSearchTarget=SavedOccurrence&{query:string;position:number};
type Page={hits:SavedOccurrence[];total:number;offset:number;nextOffset:number|null;limitReached:boolean;query:string;bookId:string;revisionToken:string};
export default function StudioBookSearch({bookId,chapterId,initial,onTarget}:{bookId:string;chapterId:string;initial:Pick<BookSearchTarget,'query'|'position'>|null;onTarget:(target:BookSearchTarget)=>boolean}){
 const {locale}=useAppPreferences(),fr=locale==='fr';
 const [query,setQuery]=useState(initial?.query??''),[page,setPage]=useState<Page|null>(null),[active,setActive]=useState(initial?.position??0),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const request=useRef<AbortController|null>(null);
 useEffect(()=>()=>request.current?.abort(),[]);
 async function load(term:string,position:number,jump=false){
   if(position<0||position>30029)return;
   try{literalSearchPattern(term);}catch{setError(fr?'Saisissez 2 à 80 caractères.':'Enter 2–80 characters.');return;}
   request.current?.abort();const controller=new AbortController();request.current=controller;
   setBusy(true);setError('');
   const offset=Math.floor(position/30)*30;
   try{
     const response=await fetch('/api/v1/books/'+bookId+'/search?'+new URLSearchParams({q:term,offset:String(offset)}),{cache:'no-store',signal:controller.signal});
     const data=await response.json() as Page;
     if(controller.signal.aborted)return;
     if(!response.ok||data.bookId!==bookId||data.query!==term||!Array.isArray(data.hits)||data.offset!==offset||typeof data.revisionToken!=='string'){
       setError(response.status===422?(fr?'Ouvrage trop volumineux pour cette recherche (500 chapitres / 20 Mio).':'Book exceeds search limits (500 chapters / 20 MiB).'):(fr?'Recherche indisponible.':'Search unavailable.'));return;
     }
     if(page&&page.query===term&&page.revisionToken!==data.revisionToken){setPage(null);setError(fr?'Le manuscrit a changé. Relancez la recherche pour actualiser les résultats.':'The manuscript changed. Search again to refresh results.');return;}
     setPage(data);
     const hit=data.hits[position-offset];
     if(hit&&(!jump||onTarget({...hit,query:term,position})))setActive(position);
     else setActive(offset);
   }catch{if(!controller.signal.aborted)setError(fr?'Recherche interrompue.':'Search interrupted.');}
   finally{if(!controller.signal.aborted)setBusy(false);}
 }
 useEffect(()=>{
   if(initial)void load(initial.query,initial.position);
   // The initial target belongs to this mounted chapter only.
   // eslint-disable-next-line react-hooks/exhaustive-deps
 },[]);
 function select(position:number){
   if(!page||busy||position<0||position>=page.total||position>30029)return;
   const hit=page.hits[position-page.offset];
   if(!hit){void load(page.query,position,true);return;}
   if(onTarget({...hit,query:page.query,position}))setActive(position);
 }
 function marked(value:string){
   if(!page)return value;
   const regex=literalSearchPattern(page.query);
   const output:React.ReactNode[]=[];let start=0;
   for(const match of value.matchAll(regex)){
     output.push(value.slice(start,match.index),<mark key={match.index} style={{background:'#f8da62',color:'#17202a'}}>{match[0]}</mark>);start=match.index+match[0].length;
   }
   output.push(value.slice(start));return output;
 }
 return <section className="studio-book-search" aria-label={fr?'Recherche dans le livre':'Find in book'}>
   <form onSubmit={e=>{e.preventDefault();setPage(null);void load(query.trim(),0,true);}}>
     <label>{fr?'Rechercher dans le livre':'Find in book'}<input type="search" value={query} minLength={2} maxLength={80} required autoComplete="off" onChange={e=>setQuery(e.target.value)}/></label>
     <button type="submit" className="button small" disabled={busy}>{fr?'Rechercher':'Search'}</button>
   </form>
   {error&&<p role="alert" className="form-error">{error}</p>}
   {page&&<><div className="chapter-find-nav" aria-live="polite">
     <span>{page.total?active+1:0} / {page.total}</span>
     <button className="button small secondary" type="button" disabled={busy||active<=0} onClick={()=>select(active-1)} aria-label={fr?'Occurrence précédente':'Previous match'}>↑</button>
     <button className="button small secondary" type="button" disabled={busy||active+1>=page.total||active>=30029} onClick={()=>select(active+1)} aria-label={fr?'Occurrence suivante':'Next match'}>↓</button>
   </div>
   <p className="source-note">{fr?'Révisions sauvegardées uniquement.':'Saved revisions only.'} {page.total>30030&&(fr?'Navigation limitée à 30 030 résultats.':'Navigation limited to 30,030 results.')}</p>
   <div className="studio-book-search-list" aria-busy={busy}>
   {page.hits.map((hit,i)=><div key={hit.chapterId+'/'+hit.revision+'/'+hit.ordinal}>
     {(i===0||page.hits[i-1].chapterId!==hit.chapterId)&&<strong className="studio-book-search-heading">{hit.chapterTitle}</strong>}
     <button type="button" className={'studio-book-search-hit'+(page.offset+i===active?' active':'')} aria-current={page.offset+i===active?'true':undefined} disabled={busy} onClick={()=>select(page.offset+i)}>
       <small>{fr?'Occurrence':'Match'} {hit.ordinal+1}{hit.chapterId===chapterId?' · '+(fr?'chapitre ouvert':'open chapter'):''}</small>
       <span>{marked(hit.snippet)}</span>
     </button>
   </div>)}
   </div>
   {page.offset>0&&<button type="button" className="button small secondary" disabled={busy} onClick={()=>void load(page.query,page.offset-30)}>{fr?'Page précédente':'Previous page'}</button>}
   {page.nextOffset!==null&&<button type="button" className="button small secondary" disabled={busy} onClick={()=>void load(page.query,page.nextOffset!)}>{fr?'Page suivante':'Next page'}</button>}
   </>}
 </section>;
}
