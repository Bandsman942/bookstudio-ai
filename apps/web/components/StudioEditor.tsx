'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {useRouter} from 'next/navigation';
import {EditorContent,useEditor} from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {safeExternalHref,tableInventory} from '@bookstudio/domain';
import EditorRibbon,{type ResourceKind} from './EditorRibbon';
import StudioResourcePanel from './StudioResourcePanel';
import ChapterPagePreview from './ChapterPagePreview';
import {PageBreak} from '@/lib/page-break-extension';
import {editorialNoteExtensions} from '@/lib/editorial-note-extension';
import {scientificMarkExtensions} from '@/lib/scientific-mark-extensions';
import {paragraphLayoutExtension} from '@/lib/paragraph-layout-extension';
import {editorialTableExtensions} from '@/lib/editorial-table-extension';
import ChapterFindReplacePanel from './ChapterFindReplacePanel';
import StudioBookSearch,{type BookSearchTarget} from './StudioBookSearch';
import ChapterSectionOutline from './ChapterSectionOutline';
import {sameSectionAtPosition,findChapterSectionByOrdinal,type SectionHeading} from '@/lib/section-outline';
import {analyzeEditorialStructure} from '@/lib/editorial-structure';
import {TextSelection} from '@tiptap/pm/state';
import AppIcon from './AppIcon';
import Link from 'next/link';
import ChapterComments from './ChapterComments';
import ChapterRevisionsPanel from './ChapterRevisionsPanel';
import ActionMenu from './ActionMenu';
import ChapterActionsMenu from './ChapterActionsMenu';
import ShortcutsHelp from './ShortcutsHelp';
import {useAppPreferences,usePreferenceActions} from './AppPreferences';
import {useToast} from './ToastProvider';
import {partBoundaryIndices} from '@/lib/book-parts';
import {Fragment} from 'react';
type Chapter={id:string;title:string;partId:string|null;updatedAt:string;revision:number};
type SaveState='saved'|'editing'|'saving'|'conflict'|'error'|'offline';
type Props={bookId:string;bookTitle:string;chapterId:string;chapterTitle:string;revision:number;initialContent:Record<string,unknown>;chapters:Chapter[];parts:{id:string;title:string}[];canEdit:boolean;orderToken:string;
 outlineTarget:{revision:number;ordinal:number}|null};
export default function StudioEditor({bookId,bookTitle,chapterId,chapterTitle,revision,initialContent,chapters,parts,canEdit,orderToken,outlineTarget}:Props){
 const {t,locale}=useAppPreferences();
 const router=useRouter();
 const preferenceActions=usePreferenceActions();
 const {notify}=useToast();
 const previousSaveState=useRef<SaveState>('saved');
 const hadSaveIssue=useRef(false);
 const currentTRef=useRef(t);currentTRef.current=t;
 const [state,setState]=useState<SaveState>('saved');
 const [currentRevision,setRevision]=useState(revision);
 const [focus,setFocus]=useState(false),[rightPanel,setRightPanel]=useState(true),[compact,setCompact]=useState<boolean|null>(null),[mobilePanel,setMobilePanel]=useState(false),[mobileNav,setMobileNav]=useState(false),[wordCount,setWordCount]=useState(0),[errorDetail,setErrorDetail]=useState('');
 const [structure,setStructure]=useState(()=>analyzeEditorialStructure(initialContent));
 const [tables,setTables]=useState(()=>tableInventory(initialContent));
 const [recovery,setRecovery]=useState<string|null>(null);
 const [leftPanel,setLeftPanel]=useState(true),[narrowNav,setNarrowNav]=useState(false),[paged,setPaged]=useState(false),[pageCount,setPageCount]=useState<number|null>(null);
 const [resource,setResource]=useState<ResourceKind|null>(null),[resourceBlocked,setResourceBlocked]=useState(false);
 const resourceBlockedRef=useRef(false);
 const onResourceActivity=useCallback((blocked:boolean)=>{resourceBlockedRef.current=blocked;setResourceBlocked(blocked);},[]);
 const [findRequest,setFindRequest]=useState<{sequence:number;replace:boolean;query?:string;ordinal?:number}|null>(null),[historyRequest,setHistoryRequest]=useState(0);
 const [sidebarMode,setSidebarMode]=useState<'chapters'|'sections'|'search'>('chapters');
 const [bookSearchInitial,setBookSearchInitial]=useState<Pick<BookSearchTarget,'query'|'position'>|null>(null);
 const partStarts=new Set(partBoundaryIndices(chapters));
 const revisionRef=useRef(revision),savedContentRef=useRef(JSON.stringify(initialContent)),pendingRef=useRef(false),savingRef=useRef(false),lastJson=useRef(JSON.stringify(initialContent));
 const outlineHandledRef=useRef<string|null>(null),searchHandledRef=useRef<string|null>(null);
 const serializeTimerRef=useRef<ReturnType<typeof setTimeout>|null>(null);
 const retryCountRef=useRef(0),retryAtRef=useRef(0),conflictRef=useRef(false);

 useEffect(()=>{
   // Autosave itself is silent; only transitions that require intervention
   // and an eventual recovery trigger one contextual notification.
   const previous=previousSaveState.current;previousSaveState.current=state;
   if(!canEdit||state===previous)return;
   if(state==='conflict'||state==='offline'||state==='error'){
     hadSaveIssue.current=true;
     const detail=errorDetail||(
       locale==='fr'?'Les modifications du chapitre « '+chapterTitle+' » ne sont pas encore enregistrées sur le serveur.':
         'Changes to “'+chapterTitle+'” have not yet been saved on the server.');
     notify({tone:state==='conflict'?'warning':'error',
       title:locale==='fr'?(state==='conflict'?'Conflit de révision du chapitre':
         state==='offline'?'Chapitre hors connexion':'Enregistrement du chapitre à vérifier'):
         (state==='conflict'?'Chapter revision conflict':
         state==='offline'?'Chapter is offline':'Chapter save needs attention'),
       detail,key:'editor-state|'+chapterId+'|'+state,durationMs:state==='offline'?9500:0});
   }else if(state==='saved'&&hadSaveIssue.current){
     hadSaveIssue.current=false;
     notify({tone:'success',title:locale==='fr'?'Enregistrement du chapitre rétabli':'Chapter save recovered',
       detail:locale==='fr'?'« '+chapterTitle+' » est maintenant enregistré à la révision '+revisionRef.current+'.':
         '“'+chapterTitle+'” is now saved at revision '+revisionRef.current+'.',
       key:'editor-recovered|'+chapterId});
   }
 },[state,canEdit,chapterId,chapterTitle,errorDetail,locale,notify]);
 const draftKey='bookstudio:draft:'+chapterId;
 const drawerCloseRef=useRef<HTMLButtonElement>(null);
 const insightsToggleRef=useRef<HTMLButtonElement>(null),insightsWasOpen=useRef(false);
 const navCloseRef=useRef<HTMLButtonElement>(null),navListRef=useRef<HTMLDivElement>(null);
 const navToggleRef=useRef<HTMLButtonElement>(null),navWasOpen=useRef(false);

 useEffect(()=>{
   const query=window.matchMedia('(max-width: 1150px)');
   const update=()=>{setCompact(query.matches);if(!query.matches){setMobilePanel(false);setMobileNav(false);}};
   update();
   query.addEventListener('change',update);
   return ()=>query.removeEventListener('change',update);
 },[]);
 useEffect(()=>{
   if(!mobilePanel){
     if(insightsWasOpen.current)insightsToggleRef.current?.focus();
     insightsWasOpen.current=false;
     return;
   }
   insightsWasOpen.current=true;
   drawerCloseRef.current?.focus();
   const handler=(event:KeyboardEvent)=>{
     if(document.querySelector('[role="dialog"][aria-modal="true"]:not(#studio-editorial-insights)'))return;
     if(event.key==='Escape'){event.preventDefault();setMobilePanel(false);return;}
     if(event.key!=='Tab')return;
     const panel=document.getElementById('studio-editorial-insights');
     const items=[...panel?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,textarea,select')||[]]
       .filter(item=>item.getClientRects().length>0);
     const first=items[0],last=items[items.length-1];
     if(!first||!last)return;
     if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
     else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
     else if(!panel?.contains(document.activeElement)){event.preventDefault();first.focus();}
   };
   document.addEventListener('keydown',handler);
   return ()=>document.removeEventListener('keydown',handler);
 },[mobilePanel]);

 useEffect(()=>{
   const mobile=window.matchMedia('(max-width: 900px)');
   const closeOnDesktop=()=>{setNarrowNav(mobile.matches);if(!mobile.matches)setMobileNav(false);};
   closeOnDesktop();
   mobile.addEventListener('change',closeOnDesktop);
   return ()=>mobile.removeEventListener('change',closeOnDesktop);
 },[]);
 useEffect(()=>{
   if(!mobileNav){
     if(navWasOpen.current)navToggleRef.current?.focus();
     navWasOpen.current=false;
     return;
   }
   navWasOpen.current=true;
   navCloseRef.current?.focus();
   const key=(event:KeyboardEvent)=>{
     if(document.querySelector('[role="dialog"][aria-modal="true"]:not(#studio-manuscript-nav)'))return;
     if(event.key==='Escape'){event.preventDefault();setMobileNav(false);return;}
     if(event.key!=='Tab')return;
     const items=[...document.querySelectorAll<HTMLElement>(
       '#studio-manuscript-nav a[href], #studio-manuscript-nav button:not([disabled]), #studio-manuscript-nav input, #studio-manuscript-nav summary'
     )].filter(item=>item.getClientRects().length>0);
     const first=items[0],last=items[items.length-1];
     if(!first||!last)return;
     if(event.shiftKey&&document.activeElement===first){
       event.preventDefault();last.focus();
     }else if(!event.shiftKey&&document.activeElement===last){
       event.preventDefault();first.focus();
     }else if(!document.getElementById('studio-manuscript-nav')?.contains(document.activeElement)){
       event.preventDefault();first.focus();
     }
   };
   document.addEventListener('keydown',key);
   return ()=>document.removeEventListener('keydown',key);
 },[mobileNav]);
 useEffect(()=>{
   const selected=navListRef.current?.querySelector<HTMLElement>('.chapter-nav-row.selected');
   if(selected)selected.scrollIntoView({block:'nearest'});
 },[chapterId,mobileNav]);

 const editor=useEditor({
   extensions:[PageBreak,StarterKit.configure({
     link:{openOnClick:false,autolink:false,linkOnPaste:false,
       isAllowedUri:(url:string)=>safeExternalHref(url)!==null}
   }),...editorialTableExtensions(()=>{
     queueMicrotask(()=>notify({tone:'warning',title:locale==='fr'?'Tableau non modifié':'Table not changed',
       detail:locale==='fr'?'Structure ou dimensions non prises en charge. Les données précédentes sont conservées.':'Unsupported structure or dimensions. Previous content was preserved.',key:'table-invalid'}));
   }),paragraphLayoutExtension(()=>queueMicrotask(()=>notify({tone:'warning',title:locale==='fr'?'Mise en forme conservée':'Formatting preserved',detail:locale==='fr'?'Cette mise en forme est réservée aux paragraphes et titres principaux. Réinitialisez-la avant de déplacer le bloc dans une liste ou un tableau.':'This formatting is supported on top-level paragraphs and headings. Reset it before moving the block into a list or table.',key:'layout-invalid'}))),...scientificMarkExtensions(()=>queueMicrotask(()=>notify({tone:'warning',title:locale==='fr'?'Mise en forme non appliquée':'Formatting not applied',detail:locale==='fr'?'La marque scientifique est incompatible avec cette sélection. Le contenu précédent est conservé.':'The scientific mark is incompatible with this selection. Previous content is preserved.',key:'science-invalid'}))),...editorialNoteExtensions(()=>queueMicrotask(()=>notify({tone:'warning',title:locale==='fr'?'Note non modifiée':'Note unchanged',detail:locale==='fr'?'Une note doit rester dans un emplacement éditorial compatible. Les données précédentes sont conservées.':'A note must remain in a supported editorial location. Previous data was preserved.',key:'note-invalid'})))],
   content:initialContent as any,
   editable:canEdit,
   immediatelyRender:false,
   onUpdate:({editor})=>{
     if(!canEdit)return;
     pendingRef.current=true;
     setState(conflictRef.current?'conflict':'editing');
     // Coalesce many keystrokes into one serialization, word-count and local write.
     // Max 350ms between local draft checkpoints even while typing continuously.
     if(serializeTimerRef.current)return;
     serializeTimerRef.current=setTimeout(()=>{
       serializeTimerRef.current=null;
       const richContent=editor.getJSON();
       lastJson.current=JSON.stringify(richContent);
       setWordCount(editor.getText().trim().split(/\s+/).filter(Boolean).length);
       setStructure(analyzeEditorialStructure(richContent));
       setTables(tableInventory(richContent));
       try{localStorage.setItem(draftKey,lastJson.current);}
       catch{setState('error');setErrorDetail(currentTRef.current('editor.storageUnavailable'));}
     },350);
   }
 });
 useEffect(()=>{if(editor)editor.setEditable(canEdit&&!paged&&!resource,false);},[editor,canEdit,paged,resource]);
 useEffect(()=>{
   if(!editor)return;
   setWordCount(editor.getText().trim().split(/\s+/).filter(Boolean).length);
   let unsavedDraft=false;
   try{const draft=localStorage.getItem(draftKey);
     if(draft&&draft!==savedContentRef.current){unsavedDraft=true;JSON.parse(draft);setRecovery(draft);}
   }catch{}
   const fragment=new URLSearchParams(window.location.hash.slice(1));
   const term=fragment.get('find'),rev=fragment.get('revision'),ordinal=fragment.get('occurrence');
   if(term!==null&&searchHandledRef.current!==window.location.hash){
     searchHandledRef.current=window.location.hash;
     const valid=term.trim().length>=2&&term.length<=80&&!/[\u0000-\u001f\u007f]/.test(term)&&
       rev!==null&&/^(0|[1-9]\d*)$/.test(rev)&&Number(rev)===revisionRef.current&&
       ordinal!==null&&/^(0|[1-9]\d*)$/.test(ordinal)&&Number.isSafeInteger(Number(ordinal));
     if(valid&&!unsavedDraft&&!pendingRef.current&&!savingRef.current){
       const position=Number(fragment.get('position')??'0');
       setBookSearchInitial({query:term,position:Number.isSafeInteger(position)&&position>=0&&position<=30029?position:0});
       setSidebarMode('search');setLeftPanel(true);
       setFindRequest(old=>({sequence:(old?.sequence??0)+1,replace:false,query:term,ordinal:Number(ordinal)}));
     }else{
       notify({tone:'warning',title:locale==='fr'?'Recherche à actualiser':'Refresh search',
         detail:locale==='fr'?'Le chapitre a changé, possède un brouillon ou la cible est invalide. Relancez la recherche.':'The chapter changed, has a draft, or the target is invalid. Search again.'});
     }
   }
   if(!outlineTarget)return;
   const target=outlineTarget;
   const targetKey=target.revision+':'+target.ordinal;
   if(outlineHandledRef.current===targetKey)return;
   outlineHandledRef.current=targetKey;
   if(target.revision!==revision||unsavedDraft){
     notify({tone:'warning',title:locale==='fr'?'Sommaire à actualiser':'Refresh the outline',
       detail:locale==='fr'?'Le chapitre a changé ou contient un brouillon local. La navigation automatique est suspendue pour ne pas cibler un mauvais passage.':
         'This chapter changed or has a local draft. Automatic navigation was paused to avoid jumping to the wrong passage.'});
     return;
   }
   const heading=findChapterSectionByOrdinal(editor.state.doc,target.ordinal);
   if(!heading||!sameSectionAtPosition(editor.state.doc,heading)){
     notify({tone:'warning',title:locale==='fr'?'Section introuvable':'Section not found',
       detail:locale==='fr'?'Cette section n’existe plus dans la révision ouverte. Revenez au sommaire global.':
         'This section no longer exists in the opened revision. Return to the book outline.'});
     return;
   }
   const frame=requestAnimationFrame(()=>{
     if(!sameSectionAtPosition(editor.state.doc,heading))return;
     editor.view.dispatch(editor.state.tr.setSelection(
       TextSelection.create(editor.state.doc,heading.position+1)
     ).scrollIntoView());
     editor.view.focus();
   });
   return ()=>cancelAnimationFrame(frame);
 },[editor,draftKey,outlineTarget?.revision,outlineTarget?.ordinal,revision,locale,notify]);
 useEffect(()=>{
   function networkDown(){
     if(pendingRef.current){setState('offline');setErrorDetail(currentTRef.current('editor.offlinePending'));}
   }
   function networkUp(){
     retryAtRef.current=0;retryCountRef.current=0;
     if(pendingRef.current&&!conflictRef.current)setState('editing');
   }
   window.addEventListener('offline',networkDown);
   window.addEventListener('online',networkUp);
   return ()=>{window.removeEventListener('offline',networkDown);window.removeEventListener('online',networkUp);};
 },[]);

 useEffect(()=>{
   if(!canEdit)return;
   const id=setInterval(async()=>{
     if(!pendingRef.current||savingRef.current||conflictRef.current||serializeTimerRef.current)return;
     if(typeof navigator!=='undefined'&&!navigator.onLine){
       setState('offline');
       setErrorDetail(currentTRef.current('editor.offlineSaved'));
       return;
     }
     if(Date.now()<retryAtRef.current)return;
     if(lastJson.current===savedContentRef.current){pendingRef.current=false;setState('saved');return;}
     const snapshot=lastJson.current,baseRevision=revisionRef.current;
     pendingRef.current=false;savingRef.current=true;setState('saving');
     const controller=new AbortController();
     const timeout=setTimeout(()=>controller.abort(),20_000);
     try{
       const response=await fetch('/api/v1/books/'+bookId+'/chapters/'+chapterId,{
         method:'PATCH',headers:{'Content-Type':'application/json'},
         body:JSON.stringify({baseRevision,content:JSON.parse(snapshot)}),
         signal:controller.signal
       });
       const body=await response.json().catch(()=>({}));
       if(response.status===409){
         conflictRef.current=true;pendingRef.current=true;
         setState('conflict');
         setErrorDetail(currentTRef.current('editor.conflictDetailed'));
         return;
       }
       if(response.status===401||response.status===403){
         conflictRef.current=true;pendingRef.current=true;
         setState('error');
         setErrorDetail(currentTRef.current('editor.sessionExpired'));
         return;
       }
       if(!response.ok||!Number.isSafeInteger(body.revision)||body.revision!==baseRevision+1){
         pendingRef.current=true;retryCountRef.current+=1;
         retryAtRef.current=Date.now()+Math.min(30_000,2_000*2**Math.min(4,retryCountRef.current-1));
         setState('error');
         setErrorDetail(currentTRef.current('editor.retry'));
         return;
       }
       retryCountRef.current=0;retryAtRef.current=0;
       revisionRef.current=body.revision;setRevision(body.revision);
       savedContentRef.current=snapshot;
       if(pendingRef.current||serializeTimerRef.current||lastJson.current!==snapshot){pendingRef.current=true;setState('editing');}
       else{
         setState('saved');
         try{localStorage.removeItem(draftKey);}catch{}
       }
     }catch{
       pendingRef.current=true;retryCountRef.current+=1;
       retryAtRef.current=Date.now()+Math.min(30_000,2_000*2**Math.min(4,retryCountRef.current-1));
       setState(typeof navigator!=='undefined'&&!navigator.onLine?'offline':'error');
       setErrorDetail(currentTRef.current('editor.connectionRetry'));
     }finally{
       clearTimeout(timeout);
       savingRef.current=false;
     }
   },1_800);
   return ()=>clearInterval(id);
 },[bookId,chapterId,draftKey,canEdit]);

 useEffect(()=>{
   if(!canEdit||!editor)return;
   const flush=()=>{
     if(serializeTimerRef.current){
       clearTimeout(serializeTimerRef.current);serializeTimerRef.current=null;
       try{
         lastJson.current=JSON.stringify(editor.getJSON());
         localStorage.setItem(draftKey,lastJson.current);
       }catch{}
     }
   };
   const handler=(event:BeforeUnloadEvent)=>{
     flush();
     if(pendingRef.current||savingRef.current){event.preventDefault();event.returnValue='';}
   };
   window.addEventListener('beforeunload',handler);
   return ()=>{flush();window.removeEventListener('beforeunload',handler);};
 },[editor,draftKey,canEdit]);

 useEffect(()=>{
   const handle=(event:KeyboardEvent)=>{
     const mod=event.ctrlKey||event.metaKey,letter=event.key.toLowerCase();
     const target=event.target instanceof Element?event.target:null;
     const typing=!!target?.closest('input,textarea,select,[contenteditable="true"],[role="textbox"]');
     if(mod&&letter==='s'&&!event.altKey){
       event.preventDefault();
       if(canEdit&&editor){
         if(serializeTimerRef.current){clearTimeout(serializeTimerRef.current);serializeTimerRef.current=null;}
         lastJson.current=JSON.stringify(editor.getJSON());
         try{localStorage.setItem(draftKey,lastJson.current);}catch{}
         pendingRef.current=lastJson.current!==savedContentRef.current;
         retryAtRef.current=0;
         if(pendingRef.current)setState('editing');
       }
       return;
     }
     if(mod&&event.shiftKey&&letter==='o'){
       event.preventDefault();
       if(!pendingRef.current&&!savingRef.current)router.push('/books/'+bookId);
       else notify({tone:'warning',title:locale==='fr'?'Enregistrement en cours':'Save in progress',
         detail:locale==='fr'?'Le chapitre doit être enregistré avant de changer de page.':'Save the chapter before navigating away.'});
     }else if(mod&&event.shiftKey&&letter==='k'){
       event.preventDefault();if(!pendingRef.current&&!savingRef.current)router.push('/search');
     }else if(event.altKey&&event.shiftKey&&(event.key==='ArrowUp'||event.key==='ArrowDown')){
       event.preventDefault();
       const current=chapters.findIndex(c=>c.id===chapterId),next=current+(event.key==='ArrowUp'?-1:1);
       if(next>=0&&next<chapters.length&&!pendingRef.current&&!savingRef.current)
         router.push('/books/'+bookId+'/chapters/'+chapters[next].id);
     }else if(event.altKey&&event.shiftKey&&letter==='m'){
       event.preventDefault();setMobileNav(v=>!v);
     }else if(event.key==='?'&&!typing&&!mod&&!event.altKey){
       event.preventDefault();document.dispatchEvent(new Event('bookstudio-shortcuts-open'));
     }
   };
   document.addEventListener('keydown',handle);
   return ()=>document.removeEventListener('keydown',handle);
 },[editor,bookId,chapterId,chapters,canEdit,draftKey,router,locale,notify]);

 function canLeaveEditor(){
   if(resourceBlockedRef.current){notify({tone:'warning',title:locale==='fr'?'Opération de l’ouvrage en cours':'Book operation in progress',detail:locale==='fr'?'Terminez l’opération ou annulez la modification des métadonnées avant de changer d’espace.':'Finish the operation or cancel the metadata edit before switching workspaces.'});return false;}
   if(pendingRef.current||savingRef.current){
     notify({tone:'warning',title:locale==='fr'?'Sauvegarde du chapitre en attente':'Chapter has pending changes',
       detail:locale==='fr'?'Attendez la confirmation « Enregistré » avant de naviguer.':
         'Wait for the “Saved” confirmation before navigating.'});
     return false;
   }
   return true;
 }

 function jumpToSection(heading:SectionHeading){
   if(!editor)return;
   if(resource&&!canLeaveEditor())return;
   if(resource)closeResource();
   if(paged){setPaged(false);}
   if(!sameSectionAtPosition(editor.state.doc,heading)){
     notify({tone:'warning',
       title:locale==='fr'?'Sommaire actualisé':'Outline changed',
       detail:locale==='fr'?
         'Le titre a changé pendant la navigation. Vérifiez le sommaire actualisé, aucune modification n’a été faite.':
         'This heading changed while navigating. Check the updated outline; no manuscript was modified.'});
     return;
   }
   const jump=()=>{
     if(!sameSectionAtPosition(editor.state.doc,heading))return;
     // Selection-only transaction. Never runs editor.update and never creates
     // a revision or autosave draft.
     editor.view.dispatch(editor.state.tr.setSelection(
       TextSelection.create(editor.state.doc,heading.position+1)
     ).scrollIntoView());
     editor.view.focus();
   };
   if(mobileNav||resource||paged){
     setMobileNav(false);
     window.requestAnimationFrame(()=>window.requestAnimationFrame(jump));
   }else jump();
 }
 function protectNavigation(event:React.MouseEvent){
   if(!canLeaveEditor())event.preventDefault();else setMobileNav(false);
 }
 function chapterSettled(){return !pendingRef.current&&!savingRef.current&&!conflictRef.current&&!recovery&&(!canEdit||state==='saved');}
 function openResource(kind:ResourceKind){
   if(resource===kind||!canLeaveEditor())return;
   if(!chapterSettled()){
     notify({tone:'warning',title:locale==='fr'?'Enregistrement du chapitre à terminer':'Finish saving the chapter',detail:locale==='fr'?'Enregistrez ou résolvez le brouillon avant d’ouvrir les outils de l’ouvrage.':'Save or resolve the chapter draft before opening book tools.'});return;
   }
   // Freeze the live editor before mounting a book-level panel. Do not navigate.
   editor?.setEditable(false,false);setMobileNav(false);setMobilePanel(false);setResource(kind);
 }
 function closeResource(){if(!canLeaveEditor())return;setResource(null);if(!paged&&canEdit){editor?.setEditable(true,false);requestAnimationFrame(()=>editor?.view.focus());}else requestAnimationFrame(()=>document.getElementById('ribbon-tab-view')?.focus());}
 function revealEditorial(target:'comments'|'tables'){
   if(resource)return;
   if(focus)setFocus(false);
   if(compact){setMobileNav(false);setMobilePanel(true);}else setRightPanel(true);
   requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById(target==='comments'?'studio-comments-anchor':'studio-tables-anchor')?.scrollIntoView({block:'start',behavior:'auto'})));
 }
 function navigateBook(path:string){if(canLeaveEditor())router.push(path);}
 function revealBookSearch(){
   if(!canLeaveEditor())return;
   setSidebarMode('search');setFocus(false);setLeftPanel(true);
   if(window.matchMedia('(max-width: 900px)').matches){setMobilePanel(false);setMobileNav(true);}
 }
 function jumpToBookMatch(target:BookSearchTarget){
   if(!canLeaveEditor()||!chapterSettled()){
     notify({tone:'warning',title:locale==='fr'?'Enregistrez le chapitre avant de naviguer':'Save chapter before navigating',detail:locale==='fr'?'Terminez ou résolvez le brouillon avant d’ouvrir un résultat enregistré.':'Finish or resolve your draft before opening a saved result.'});return false;
   }
   if(target.chapterId===chapterId){
     if(target.revision!==revisionRef.current){notify({tone:'warning',title:locale==='fr'?'Recherche à actualiser':'Refresh search',detail:locale==='fr'?'La révision du chapitre a changé. Relancez la recherche.':'The chapter revision changed. Search again.'});return false;}
     setPaged(false);setResource(null);setMobileNav(false);
     setFindRequest(old=>({sequence:(old?.sequence??0)+1,replace:false,query:target.query,ordinal:target.ordinal}));
     return true;
   }
   setMobileNav(false);
   router.push('/books/'+bookId+'/chapters/'+target.chapterId+'#'+new URLSearchParams({find:target.query,revision:String(target.revision),occurrence:String(target.ordinal),position:String(target.position)}));
   return true;
 }
 function toggleLeftPanel(){
   if(focus)setFocus(false);
   if(window.matchMedia('(max-width: 900px)').matches){setMobilePanel(false);setMobileNav(v=>!v);}else setLeftPanel(v=>!v);
 }
 function toggleEditorialPanel(){
   if(focus)setFocus(false);
   if(compact){setMobileNav(false);setMobilePanel(open=>!open);}
   else setRightPanel(open=>!open);
 }
 return <div className={'studio '+(focus?'studio-focus ':'')+(mobilePanel?'studio-mobile-insights-open ':'')+
     (mobileNav?'studio-mobile-navigation-open ':'')+(!leftPanel?'studio-left-hidden ':'')+(paged?'studio-paged':'')}>
  {mobileNav&&<button type="button" className="studio-nav-backdrop" aria-label={locale==='fr'?'Fermer la navigation':'Close navigation'} onClick={()=>setMobileNav(false)}/>}
  <aside id="studio-manuscript-nav" className="studio-sidebar" aria-label={t('editor.manuscript')}
    role={mobileNav?'dialog':undefined} aria-modal={mobileNav?true:undefined}>
    <button ref={navCloseRef} type="button" className="studio-nav-close" aria-label={locale==='fr'?'Fermer les chapitres':'Close chapters'} onClick={()=>setMobileNav(false)}>×</button>
    <div className="studio-nav-context">
     <div className="studio-compact-brand"><Link href="/library" className="brand" title="BookStudio AI" aria-label="BookStudio AI" onClick={protectNavigation}><span className="brand-symbol">B✦</span><span>BookStudio <b>AI</b></span></Link></div>
     <div className="studio-nav-iconbar" role="group" aria-label={locale==='fr'?'Navigation du livre':'Book navigation'}>
      <Link href={'/books/'+bookId} className="studio-mini-action" title={t('editor.bookOverview')} aria-label={t('editor.bookOverview')} onClick={protectNavigation}><AppIcon name="arrowLeft"/></Link>
      <Link href={'/books/'+bookId+'#book-outline'} className="studio-mini-action" title={locale==='fr'?'Sommaire global':'Book outline'} aria-label={locale==='fr'?'Sommaire global':'Book outline'} onClick={protectNavigation}><AppIcon name="manuscript"/></Link>
      <button type="button" className="studio-mini-action" title={locale==='fr'?'Rechercher dans ce livre':'Search this book'} aria-label={locale==='fr'?'Rechercher dans ce livre':'Search this book'} onClick={revealBookSearch}><AppIcon name="search"/></button>
     </div>
     <div className="studio-book-title" title={bookTitle}>{bookTitle}</div>
    </div>
    <div className="studio-outline-tabs" role="group"
      aria-label={locale==='fr'?'Choisir la navigation latérale':'Choose sidebar navigation'}>
      <button type="button" className={sidebarMode==='chapters'?'active':''}
        aria-pressed={sidebarMode==='chapters'} onClick={()=>setSidebarMode('chapters')}>
        <AppIcon name="chapter" size={15}/>{locale==='fr'?'Chapitres':'Chapters'}
      </button>
      <button type="button" className={sidebarMode==='sections'?'active':''}
        aria-pressed={sidebarMode==='sections'} onClick={()=>setSidebarMode('sections')}>
        <AppIcon name="manuscript" size={15}/>{locale==='fr'?'Sections':'Sections'}
      </button>
      <button type="button" className={sidebarMode==='search'?'active':''} aria-pressed={sidebarMode==='search'} onClick={revealBookSearch}><AppIcon name="search" size={15}/>{locale==='fr'?'Recherche':'Search'}</button>
    </div>
    {sidebarMode==='search'?<StudioBookSearch bookId={bookId} chapterId={chapterId} initial={bookSearchInitial} onTarget={jumpToBookMatch}/>:sidebarMode==='chapters'?
      <div ref={navListRef} className="chapter-navigation"
        role="navigation" aria-label={locale==='fr'?'Liste des chapitres':'Chapter list'}>
        {chapters.map((c,i)=>
          <Fragment key={c.id}>
           {partStarts.has(i)&&<div className="studio-chapter-part" role="heading" aria-level={3}>
             {parts.find(part=>part.id===c.partId)?.title??(locale==='fr'?'Partie':'Part')}
           </div>}
          <div className={'chapter-nav-row'+(c.id===chapterId?' selected':'')} data-context-surface>
            <Link href={'/books/'+bookId+'/chapters/'+c.id} onClick={protectNavigation}
              className={'chapter-nav-link '+(c.id===chapterId?'selected':'')}
              aria-current={c.id===chapterId?'page':undefined}>
              <AppIcon name="chapter" size={16}/><span>{String(i+1).padStart(2,'0')}. {c.title}</span>
            </Link>
            <ChapterActionsMenu bookId={bookId} chapterId={c.id} title={c.title}
              revision={c.revision} updatedAt={c.updatedAt} editable={canEdit}
              beforeNavigate={canLeaveEditor}
              reorder={{token:orderToken,index:i,total:chapters.length}}/>
          </div></Fragment>)}
      </div>:
      <ChapterSectionOutline editor={editor} onJump={jumpToSection}
        bookId={bookId} onNavigate={protectNavigation}/>}

    <div className="sidebar-footer studio-compact-footer" title={t('editor.sidebarNote')}>{t('editor.sidebarNote')}</div>
  </aside>
  <main className="studio-center">
    <div className="studio-topbar">
      <div className="studio-quick-nav">
        <button type="button" className="studio-nav-toggle" ref={navToggleRef}
          aria-controls="studio-manuscript-nav" onClick={()=>{setMobilePanel(false);setMobileNav(v=>!v);}}
          aria-label={locale==='fr'?'Afficher les options et les chapitres à gauche':'Show left options and chapters'}
          aria-expanded={mobileNav}>☰</button>
        <Link className="studio-quick-overview" href={'/books/'+bookId} onClick={protectNavigation}>
          <AppIcon name="arrowLeft" size={15}/>{t('editor.bookOverview')}
        </Link>
        <span className="breadcrumb"><Link href={'/books/'+bookId} onClick={protectNavigation}>{bookTitle}</Link> / <strong>{chapterTitle}</strong></span>
      </div>
      <div className="studio-actions">
        <span className={'save-state save-'+state}>{!canEdit?t('common.readOnly'):state==='saved'?'✓ '+t('editor.saved'):state==='editing'?'● '+t('editor.modified'):state==='saving'?'◌ '+t('editor.saving'):state==='conflict'?'⚠ '+t('editor.conflict'):state==='offline'?'◌ '+t('editor.offlineDraft'):'⚠ '+t('editor.unsaved')}</span>
        <ChapterFindReplacePanel editor={editor} chapterTitle={chapterTitle} canEdit={canEdit&&!paged&&!resource} available={!paged&&!resource} openRequest={findRequest}
          canReplaceNow={()=>canEdit&&!paged&&!resource&&!conflictRef.current&&!recovery&&
            state!=='conflict'&&state!=='offline'&&state!=='error'&&
            (typeof navigator==='undefined'||navigator.onLine)}/>
        <button type="button" className="studio-shortcuts-trigger" title={locale==='fr'?'Raccourcis clavier (?)':'Keyboard shortcuts (?)'}
          aria-label={locale==='fr'?'Aide des raccourcis clavier':'Keyboard shortcuts help'}
          onClick={()=>document.dispatchEvent(new Event('bookstudio-shortcuts-open'))}>?</button>
        <ChapterRevisionsPanel bookId={bookId} chapterId={chapterId}
          canEdit={canEdit&&!resource} available={!resource} openRequest={historyRequest} getCurrentRevision={()=>revisionRef.current}
          canRestoreNow={()=>canEdit&&!paged&&!resource&&!pendingRef.current&&!savingRef.current&&
            !conflictRef.current&&state==='saved'&&!recovery}
          onRestored={()=>router.refresh()}/>
        <button type="button" className="studio-insights-toggle" ref={insightsToggleRef}
          title={t('editor.editorial')} aria-label={t('editor.editorial')}
          aria-controls={(compact===true?mobilePanel:compact===false&&rightPanel)?'studio-editorial-insights':undefined}
          aria-expanded={compact===true?mobilePanel:compact===false&&rightPanel}
          onClick={toggleEditorialPanel}><AppIcon name="sparkles" size={20}/></button>
        <ActionMenu label={t('editor.display')} actions={[
          {label:locale==='fr'?'Rechercher dans tous les chapitres du livre':'Search across book chapters',
            onSelect:()=>{if(canLeaveEditor())router.push('/search?bookId='+bookId);}},
          {label:t(focus?'editor.focusOff':'editor.focusOn'),
            onSelect:()=>setFocus(value=>!value)},
          {label:compact?t(mobilePanel?'editor.panelClose':'editor.panelOn'):t(rightPanel?'editor.panelOff':'editor.panelOn'),
            onSelect:toggleEditorialPanel},
          ...preferenceActions
        ]}/>
      </div>
    </div>
    <EditorRibbon editor={editor} canEdit={canEdit} view={{paged,onPage:()=>{if(!canLeaveEditor())return;if(chapterSettled()){setResource(null);setPaged(true);}else notify({tone:'warning',title:locale==='fr'?'Enregistrez le chapitre avant l’aperçu':'Save the chapter before preview',detail:locale==='fr'?'Attendez la confirmation « Enregistré » pour calculer les pages de la révision sauvegardée.':'Wait for the Saved confirmation to calculate pages from the saved revision.',key:'chapter-preview-pending'});},onEdit:()=>{if(!canLeaveEditor())return;setResource(null);setPaged(false);},focus,onFocus:()=>setFocus(v=>!v),left:!focus&&(narrowNav?mobileNav:leftPanel),onLeft:toggleLeftPanel,right:!focus&&(compact?mobilePanel:rightPanel),onRight:toggleEditorialPanel}} workspace={{resource,onResource:openResource,onFind:replace=>{if(!paged&&!resource)setFindRequest(old=>({sequence:(old?.sequence??0)+1,replace}));},onBookSearch:revealBookSearch,onHistory:()=>{if(!resource)setHistoryRequest(old=>old+1);},onComments:()=>revealEditorial('comments'),onOutline:()=>navigateBook('/books/'+bookId+'#book-outline'),onInventory:()=>revealEditorial('tables'),onShortcuts:()=>document.dispatchEvent(new Event('bookstudio-shortcuts-open'))}}/>
    {recovery&&<div role="alert" className="editor-warning">{t('editor.draftRecovery')}
      <button onClick={()=>{try{editor?.commands.setContent(JSON.parse(recovery) as any);setRecovery(null);}catch{setErrorDetail(t('editor.draftUnreadable'));}}}>{t('editor.draftRestore')}</button>
      <button onClick={()=>{setRecovery(null);try{localStorage.removeItem(draftKey)}catch{}}}>{t('editor.draftIgnore')}</button>
    </div>}
    {(state==='conflict'||state==='error'||state==='offline')&&<div className="editor-warning" role="alert">{errorDetail}</div>}
    {resource&&<StudioResourcePanel key={resource} kind={resource} bookId={bookId} editable={canEdit} canCreateNow={chapterSettled} blocked={resourceBlocked} onActivityChange={onResourceActivity} onClose={closeResource} onManageVersions={()=>navigateBook('/books/'+bookId+'#book-versions')}/>}
    {paged&&!resource&&<ChapterPagePreview bookId={bookId} chapterId={chapterId} revision={currentRevision} onCount={setPageCount} onClose={()=>setPaged(false)}/>}
    <div className="editor-scroll" hidden={paged||!!resource}><article className="editor-sheet"><span className="chapter-label">{t('editor.chapterTitle')}</span><h1>{chapterTitle}</h1><div className="editor-rule"/><EditorContent editor={editor} className="prose-editor"/></article></div>
    <div className="editor-status"><span>{t('editor.wordCount',{count:wordCount.toLocaleString(locale==='fr'?'fr-FR':'en-US')})}</span><span>{t('editor.revision',{count:currentRevision})}</span>{pageCount!==null&&<span>{pageCount} {locale==='fr'?'pages PDF':'PDF pages'}</span>}<span>{t('editor.autosave')}</span></div>
  </main>
  {compact&&mobilePanel&&<button type="button" className="studio-insights-backdrop" aria-label={t('editor.panelClose')} onClick={()=>setMobilePanel(false)}/>}
  {((compact===false&&rightPanel)||(compact===true&&mobilePanel))&&<aside id="studio-editorial-insights"
    className="studio-insights" aria-label={t('editor.editorial')}
    role={compact?'dialog':undefined} aria-modal={compact?true:undefined}>
    <button ref={drawerCloseRef} type="button" className="studio-insights-close"
      aria-label={t('editor.panelClose')} onClick={()=>setMobilePanel(false)}>×</button>
    <div className="insights-header"><span><AppIcon name="sparkles"/></span><strong>{t('editor.editorial')}</strong><small>{t('editor.coming')}</small></div>
    <section className="insight-card studio-structure-card" aria-label={locale==='fr'?'Repères éditoriaux locaux':'Local editorial indicators'}>
      <span className="eyebrow">{locale==='fr'?'Structure du chapitre':'Chapter structure'}</span>
      <div className="studio-structure-stats">
        <div><strong>{structure.words.toLocaleString(locale==='fr'?'fr-FR':'en-US')}</strong><span>{locale==='fr'?'mots':'words'}</span></div>
        <div><strong>{structure.paragraphs.toLocaleString(locale==='fr'?'fr-FR':'en-US')}</strong><span>{locale==='fr'?'paragraphes':'paragraphs'}</span></div>
        <div><strong>{structure.headings.toLocaleString(locale==='fr'?'fr-FR':'en-US')}</strong><span>{locale==='fr'?'titres':'headings'}</span></div>
      </div>
      {structure.longParagraphs>0&&<p className="studio-structure-warning">
        {locale==='fr'?`${structure.longParagraphs} paragraphe(s) de plus de 180 mots à relire pour la lisibilité.`:
          `${structure.longParagraphs} paragraph(s) over 180 words to review for readability.`}
      </p>}
      <p className="studio-structure-disclaimer">{locale==='fr'?
        'Repères calculés sur ce chapitre, dans votre navigateur. Aucune transmission à un service IA ; les suggestions automatiques restent à venir.':
        'Indicators are calculated on this chapter in your browser. Nothing is sent to an AI service; automatic suggestions are not yet available.'}</p>
    </section>
    <section id="studio-tables-anchor" className="insight-card studio-structure-card" aria-label={locale==='fr'?'Répertoire des tableaux':'Table inventory'}>
      <span className="eyebrow">{locale==='fr'?'Tableaux et légendes':'Tables and captions'}</span>
      <div className="studio-structure-stats">
        <div><strong>{tables.tables}</strong><span>{locale==='fr'?'tableaux':'tables'}</span></div>
        <div><strong>{tables.captioned}</strong><span>{locale==='fr'?'légendés':'captioned'}</span></div>
        <div><strong>{tables.unlabeled}</strong><span>{locale==='fr'?'sans légende numérotée':'without numbered caption'}</span></div>
      </div>
      {(tables.emptyCaptions>0||tables.orphanCaptions>0)&&<p className="studio-structure-warning">{locale==='fr'?`${tables.emptyCaptions} légende(s) vide(s) · ${tables.orphanCaptions} orpheline(s)`:`${tables.emptyCaptions} empty caption(s) · ${tables.orphanCaptions} orphan(s)`}</p>}
      {tables.entries.length>0&&<details className="studio-insights-help"><summary>{locale==='fr'?'Liste des tableaux légendés':'List of captioned tables'} ({tables.entries.length})</summary><ul>{tables.entries.map(entry=><li key={entry.number}>{entry.number} — {entry.description}</li>)}</ul></details>}
      <p className="studio-structure-disclaimer">{locale==='fr'?'Calcul local du chapitre. Les légendes manuelles ne sont pas comptées. Les descriptions longues sont abrégées uniquement dans le répertoire.':'Calculated locally for this chapter. Manual captions are not counted. Long descriptions are shortened only in the index.'}</p>
    </section>
    <details className="studio-insights-help"><summary><AppIcon name="info" size={15}/>{t('editor.yourWriting')}</summary><p>{t('editor.editorialCopy')}</p></details>
    <div id="studio-comments-anchor"><ChapterComments bookId={bookId} chapterId={chapterId} revision={currentRevision} saveState={state} canEdit={canEdit}/></div>
    <details className="studio-insights-help"><summary><AppIcon name="sparkles" size={15}/>{t('editor.next')}</summary><p>{t('editor.style')} · {t('editor.suggestions')} · {t('editor.bibliography')}</p></details>
    <div className="insights-footer studio-compact-footer" title={t('editor.respects')}>{t('editor.respects')}</div>
  </aside>}
  <ShortcutsHelp/>
 </div>;
}
