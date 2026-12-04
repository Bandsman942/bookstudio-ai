'use client';
import {useEffect,useRef,useState} from 'react';
import AppIcon from './AppIcon';
import DocxCompleteImportPanel from './DocxCompleteImportPanel';
import DocxReviewReportPanel from './DocxReviewReportPanel';
import type {DocxReviewReport} from '@/lib/docx-review-report';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
import {reviewDocx,type DocxPreview,DocxPreviewError} from '@/lib/docx-preview';
import {reviewedInline,type TextBlock,type StructuredBlock} from '@/lib/docx-reviewed-structure';
import {scientificStyle,EDITORIAL_FONT_FAMILIES} from '@bookstudio/domain';

const MAX_BYTES=20*1024*1024;
const PREVIEW_PAGE_SIZE=24;
const copy={
 fr:{
  title:'Prévisualisation complète du manuscrit DOCX',
  reading:'Lecture du fichier privé directement depuis Supabase…',
  analysing:'Analyse de tous les paragraphes Word lisibles…',
  subtitle:'Aperçu à réviser — fidélité Word non vérifiée',
  intro:'Le fichier original est conservé. Le texte est analysé dans votre navigateur sans envoi vers l’IA.',
  close:'Fermer',goImport:'Aller à la création des chapitres',empty:'Aucun paragraphe simple détecté.',
  invalid:'Ce DOCX dépasse les limites de sécurité de l’archive ou contient des éléments suspects. Aucune portion n’est masquée : analyse refusée.',
  corrupted:'Ce DOCX paraît corrompu ou contient du XML invalide.',
  tableUnsupported:'Un tableau contient une structure ou une fusion non prise en charge. L’analyse complète est arrêtée pour éviter un import partiel. Revoyez ce tableau dans le fichier original.',
  tableLimit:'Un tableau dépasse les limites de lignes, colonnes ou cellules. Réduisez sa taille dans une copie du fichier avant de réessayer.',
  network:'Connexion au stockage interrompue ou lien expiré. Rouvrez ce fichier.',
  scanBlocked:'Mode de sécurité strict : analyse antivirus fiable requise avant prévisualisation.',
  warnings:'Éléments nécessitant une revue humaine',
  count:'{count} blocs de texte disponibles sur {chars} caractères. La pagination concerne uniquement l’affichage.',
  page:'Page {page} sur {pages}',previous:'Précédent',next:'Suivant',
  noWarnings:'Aucune omission identifiée par les contrôles de base. La fidélité Word n’est pas certifiée.',
  'STYLE_CHAIN_REVIEW':'Style manquant, ambigu, cyclique ou chaîne de plus de 16 styles : vérifier le formatage.',
  'STYLE_TOGGLE_REVIEW':'Propriétés basculées dans plusieurs styles : la propriété du style le plus proche est retenue ; vérifier dans Word.',
  'ENDNOTES_NOT_RENDERED':'Notes de fin présentes : non importées.',
  'NOTE_FORMAT_REVIEW':'Les notes sont converties en texte éditorial ; leur mise en forme complexe est omise.',
  'NOTE_STRUCTURE_REVIEW':'Une référence de note est absente, ambiguë ou hors limites : note non importée.',
  'LINK_REVIEW':'Lien interne, ambigu ou non sûr : texte conservé, lien omis.',
  'TABLE_APPEARANCE_REVIEW':'Structure des tableaux conservée ; largeurs, bordures et apparence Word non garanties.',
  'TABLE_STRUCTURE_REVIEW':'Titres de cellules normalisés en paragraphes.',
  'LIST_LAYOUT_REVIEW':'Retraits et mise en page des listes normalisés selon le modèle du Studio.',
  'UNSUPPORTED_CONTENT_REVIEW':'Contenu Word non pris en charge présent : comparer avec l’original.',
  'PAGE_BREAK_REVIEW':'Saut de page Word représenté par un saut de ligne.',
  'IMAGES_PRESENT':'Images présentes : non restituées dans le texte.',
  'NOTES_PRESENT':'Notes de bas de page ou de fin présentes : non restituées.',
  'TABLES_NOT_RENDERED':'Tableaux présents : non restitués.',
  'TRACKED_CHANGES_PRESENT':'Modifications suivies présentes : vérifier dans Word.',
  'FIELDS_NOT_EVALUATED':'Champs dynamiques présents : non évalués.',
  'DRAWINGS_NOT_RENDERED':'Dessins et formes présents : non restitués.',
  'EXTERNAL_LINKS_PRESENT':'Liens externes présents : jamais chargés.',
  'LONG_PARAGRAPH_SEGMENTED':'Certains longs paragraphes sont divisés en blocs consécutifs : le texte n’a pas été coupé.',
  'LIST_STRUCTURE_REVIEW':'Certaines listes ne peuvent pas être reproduites : numérotation personnalisée, parent manquant, paragraphes incompatibles ou vides. Vérifiez le fichier source.',
  'LIST_BULLET_NORMALIZED':'Les symboles de puces Word sont représentés par une puce standard.',
  'PARAGRAPH_LAYOUT_REVIEW':'Mise en page de paragraphe partiellement prise en charge : vérifier les propriétés Word non représentées.',
  'INLINE_FORMAT_REVIEW':'Formatages directs non pris en charge : vérifier le fichier Word original.',
  'FONT_FAMILY_REVIEW':'Police Word non représentable, liée à un thème ou non prise en charge dans une liste : police omise, texte conservé.',
  'FONT_SIZE_REVIEW':'Taille Word non représentable ou non prise en charge dans une liste : taille omise, sans arrondi.',
  'COLOR_REVIEW':'Couleur ou fond Word hors palette, lié à un thème ou à un motif : propriété omise.',
  'SCRIPT_REVIEW':'Position des caractères non prise en charge : vérifier l’exposant ou l’indice dans l’original.',
  'HIGHLIGHT_NORMALIZED':'Le surlignage Word est normalisé vers la palette de lecture du Studio.',
  'INHERITED_FORMAT_REVIEW':'Styles hérités non résolus ; seuls le gras, italique, soulignement simple et barré directement appliqués sont repris.',
  'HEADING_LEVEL_UNSUPPORTED':'Titres Word de niveau 4 à 9 : niveau H2 de repli à vérifier ; la hiérarchie exacte n’est pas conservée.',
  'NO_SIMPLE_TEXT_FOUND':'Aucun paragraphe simple à présenter.'
 },
 en:{
  title:'Full DOCX manuscript preview',reading:'Reading the private file directly from Supabase…',
  analysing:'Analyzing all readable Word paragraphs…',
  subtitle:'Review required — Word fidelity not verified',
  intro:'The original file remains stored. Text is analyzed in your browser, not sent to AI.',
  close:'Close',goImport:'Go to chapter creation',empty:'No simple paragraphs found.',
  invalid:'This DOCX exceeds archive safety limits or contains unsafe elements. No partial preview is shown.',
  corrupted:'The DOCX appears corrupt or contains invalid XML.',
  tableUnsupported:'A table has an unsupported structure or merge. The complete analysis was stopped to prevent a partial import. Review that table in the source file.',
  tableLimit:'A table exceeds the row, column or cell limits. Reduce its size in a copy of the file before trying again.',
  network:'Storage connection failed or signed link expired. Reopen this file.',
  scanBlocked:'Strict security mode: reliable antivirus clearance is required before preview.',
  warnings:'Content needing human review',
  count:'{count} text blocks available, {chars} characters. Pagination only affects rendering.',
  page:'Page {page} of {pages}',previous:'Previous',next:'Next',
  noWarnings:'No omissions detected by basic checks. Word fidelity is not certified.',
  'STYLE_CHAIN_REVIEW':'Missing, ambiguous, cyclic style or chain longer than 16: review formatting.',
  'STYLE_TOGGLE_REVIEW':'Toggle properties in multiple styles: the nearest style property is retained; review in Word.',
  'ENDNOTES_NOT_RENDERED':'Endnotes present: not imported.',
  'NOTE_FORMAT_REVIEW':'Notes become editorial text; complex note formatting is omitted.',
  'NOTE_STRUCTURE_REVIEW':'A note reference is missing, ambiguous or exceeds limits: note omitted.',
  'LINK_REVIEW':'Internal, ambiguous or unsafe link: text kept, link omitted.',
  'TABLE_APPEARANCE_REVIEW':'Table structure kept; Word widths, borders and appearance are not guaranteed.',
  'TABLE_STRUCTURE_REVIEW':'Cell headings normalized to paragraphs.',
  'LIST_LAYOUT_REVIEW':'List indentation and layout normalized to the Studio model.',
  'UNSUPPORTED_CONTENT_REVIEW':'Unsupported Word content present: compare with the original.',
  'PAGE_BREAK_REVIEW':'Word page break represented as a line break.',
  'IMAGES_PRESENT':'Images present: not rendered in text.',
  'NOTES_PRESENT':'Footnotes or endnotes present: not rendered.',
  'TABLES_NOT_RENDERED':'Tables present: not rendered.',
  'TRACKED_CHANGES_PRESENT':'Tracked changes present: review in Word.',
  'FIELDS_NOT_EVALUATED':'Dynamic fields present: not evaluated.',
  'DRAWINGS_NOT_RENDERED':'Drawings present: not rendered.',
  'EXTERNAL_LINKS_PRESENT':'External links present: never followed.',
  'LONG_PARAGRAPH_SEGMENTED':'Some long paragraphs were divided into consecutive blocks without losing text.',
  'LIST_STRUCTURE_REVIEW':'Some lists cannot be reproduced: custom numbering, missing parent, incompatible or empty paragraphs. Review the source file.',
  'LIST_BULLET_NORMALIZED':'Word bullet symbols are represented by a standard bullet.',
  'PARAGRAPH_LAYOUT_REVIEW':'Paragraph layout partially supported: review unmapped Word properties.',
  'INLINE_FORMAT_REVIEW':'Unsupported direct formatting: review the original Word file.',
  'FONT_FAMILY_REVIEW':'Word font cannot be represented, uses a theme or is unsupported in a list: font omitted, text kept.',
  'FONT_SIZE_REVIEW':'Word size cannot be represented or is unsupported in a list: size omitted without rounding.',
  'COLOR_REVIEW':'Word color or shading is outside the palette or uses a theme/pattern: property omitted.',
  'SCRIPT_REVIEW':'Unsupported character position: review superscript or subscript in the original.',
  'HIGHLIGHT_NORMALIZED':'Word highlighting is normalized to the Studio reading palette.',
  'INHERITED_FORMAT_REVIEW':'Some inherited properties require review.',
  'HEADING_LEVEL_UNSUPPORTED':'Word heading levels 4–9: review the H2 fallback; exact hierarchy is not preserved.',
  'NO_SIMPLE_TEXT_FOUND':'No simple text paragraph found.'
 }
} as const;
type Warning=keyof typeof copy.fr;
const fmt=(s:string,data:Record<string,number>)=>s.replace(/\{(\w+)\}/g,(_,key:string)=>String(data[key]??0));
function reviewedLayoutStyle(layout?:import('@/lib/docx-paragraph-layout').ReviewedLayout){
 return {textAlign:layout?.textAlign,textIndent:layout?.firstLineIndent!==undefined?layout.firstLineIndent+'pt':undefined,lineHeight:layout?.lineSpacing};
}
function structuredText(block:TextBlock){
 return reviewedInline(block).map((node,i)=>{const science=scientificStyle(node.marks);return node.type==='editorialNote'?
  <span key={i} className="source-note"> [* {String(node.attrs?.body)}] </span>:
  <span key={i} title={node.marks?.find(m=>m.type==='link')?.attrs?.href as string|undefined} style={{
   whiteSpace:'pre-wrap',fontWeight:node.marks?.some(m=>m.type==='bold')?'bold':undefined,
   fontStyle:node.marks?.some(m=>m.type==='italic')?'italic':undefined,
   color:science.color?'#'+science.color:undefined,backgroundColor:science.highlight?'#'+science.highlight.hex:undefined,
   fontFamily:science.fontFamily?EDITORIAL_FONT_FAMILIES[science.fontFamily]:undefined,
   fontSize:science.fontSize!==null?(science.fontSize*(science.script?0.72:1))+'pt':science.script?'0.72em':undefined,
   verticalAlign:science.script==='superscript'?'super':science.script==='subscript'?'sub':undefined,
   textDecoration:[node.marks?.some(m=>m.type==='underline'||m.type==='link')?'underline':'',node.marks?.some(m=>m.type==='strike')?'line-through':''].filter(Boolean).join(' ')||undefined
  }}>{node.text}</span>;});
}
function structuredPreview(block:StructuredBlock,key:number){
 if(block.kind==='table')return <div key={key} style={{overflowX:'auto'}}><table><tbody>{block.rows.map((row,r)=><tr key={r}>{row.map((cell,c)=>{
  const Tag=cell.header?'th':'td';return <Tag key={c} colSpan={cell.colspan} rowSpan={cell.rowspan}>{cell.paragraphs.map((p,i)=><p key={i}>{structuredText(p)}</p>)}</Tag>;
 })}</tr>)}</tbody></table></div>;
 if(block.kind==='heading')return <h3 key={key} style={reviewedLayoutStyle(block.layout)}><small className="source-note">H{block.headingLevel??2} · </small>{structuredText(block)}</h3>;
 return <p key={key} style={{...reviewedLayoutStyle(block.layout),...(block.list?{paddingInlineStart:(1+(block.list.depth??0))*1.25+'rem'}:{})}}>
  {block.list&&!block.list.continuation&&<span>{block.list.kind==='bullet'?'• ':block.list.ordinal+'. '}</span>}{structuredText(block)}
 </p>;
}
export default function DocxPreviewDialog({bookId,name,onClose,editable}:{
 bookId:string;name:string;onClose:()=>void;editable:boolean
}){
 const {locale}=useAppPreferences(),t=copy[locale];
 const {notify}=useToast();
 const [stage,setStage]=useState<'reading'|'analysing'>('reading');
 const [preview,setPreview]=useState<DocxPreview|null>(null),[error,setError]=useState('');
 const [report,setReport]=useState<DocxReviewReport|null>(null);
 const [page,setPage]=useState(0),[importBusy,setImportBusy]=useState(false);
 const closeRef=useRef<HTMLButtonElement>(null),articleRef=useRef<HTMLDivElement>(null);
 useEffect(()=>{closeRef.current?.focus();},[]);
 useEffect(()=>{
   const key=(event:KeyboardEvent)=>{if(event.key==='Escape'&&!importBusy)onClose();};
   document.addEventListener('keydown',key);
   return ()=>document.removeEventListener('keydown',key);
 },[importBusy,onClose]);
 useEffect(()=>{
   const controller=new AbortController();
   async function inspect(){
     setPreview(null);setReport(null);setError('');setStage('reading');
     try{
       const signed=await fetch('/api/v1/books/'+bookId+'/files',{
         method:'POST',headers:{'Content-Type':'application/json'},
         body:JSON.stringify({action:'download',name}),signal:controller.signal
       });
       if(!signed.ok){
         const detail=await signed.json().catch(()=>({})) as {error?:string};
         throw Error(detail.error==='SOURCE_SCAN_REQUIRED'?'SOURCE_SCAN_REQUIRED':'NETWORK');
       }
       const ticket=await signed.json() as {url?:string};
       if(typeof ticket.url!=='string')throw Error('NETWORK');
       const url=new URL(ticket.url);
       if(url.protocol!=='https:'||url.username||url.password||
          !/^[a-z0-9-]+\.supabase\.co$/.test(url.hostname)||
          !url.pathname.startsWith('/storage/v1/object/sign/')||
          !url.searchParams.has('token'))throw Error('NETWORK');
       const response=await fetch(url.toString(),{method:'GET',cache:'no-store',signal:controller.signal});
       if(!response.ok||Number(response.headers.get('content-length')||0)>MAX_BYTES)throw Error('NETWORK');
       const bytes=new Uint8Array(await response.arrayBuffer());
       if(controller.signal.aborted)return;
       if(bytes.byteLength>MAX_BYTES)throw new DocxPreviewError('DOCX_ARCHIVE_LIMIT');
       setStage('analysing');
       await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
       if(controller.signal.aborted)return;
       const result=await reviewDocx(bytes);
       if(!controller.signal.aborted){setPreview(result.preview);setReport(result.report);setPage(0);}
     }catch(e){
       if(controller.signal.aborted)return;
       const msg=e instanceof DocxPreviewError?
         e.code==='DOCX_TABLE_UNSUPPORTED'?t.tableUnsupported:e.code==='DOCX_TABLE_LIMIT'?t.tableLimit:
         ['DOCX_CORRUPTED','DOCX_INVALID_XML'].includes(e.code)?t.corrupted:t.invalid:
         e instanceof Error&&e.message==='SOURCE_SCAN_REQUIRED'?t.scanBlocked:t.network;
       setError(msg);
       notify({tone:e instanceof Error&&e.message==='SOURCE_SCAN_REQUIRED'?'warning':'error',
         title:locale==='fr'?'Prévisualisation DOCX impossible':'DOCX preview failed',
         detail:(locale==='fr'?'Pour « ':'For “')+name.slice(37)+(locale==='fr'?' » : ':'”: ')+msg,
         key:'docx-preview|'+bookId+'|'+name+'|'+msg});
     }
   }
   void inspect();
   return ()=>controller.abort();
 },[bookId,name,t.corrupted,t.invalid,t.network,locale,notify]);
 const pages=Math.max(1,Math.ceil((preview?.blocks.length??0)/PREVIEW_PAGE_SIZE));
 const visible=preview?.blocks.slice(page*PREVIEW_PAGE_SIZE,(page+1)*PREVIEW_PAGE_SIZE)??[];
 function jump(to:number){setPage(Math.max(0,Math.min(pages-1,to)));articleRef.current?.scrollTo({top:0});}
 return <div className="modal-backdrop docx-preview-backdrop" onMouseDown={e=>{
   if(e.target===e.currentTarget&&!importBusy)onClose();
 }}>
   <section className="modal docx-preview-modal" role="dialog" aria-modal="true"
     aria-labelledby="docx-preview-title" aria-describedby="docx-preview-subtitle">
     <button ref={closeRef} className="close" type="button" disabled={importBusy}
       aria-label={t.close} onClick={onClose}>×</button>
     <span className="eyebrow">DOCX · {t.subtitle}</span>
     <h2 id="docx-preview-title"><AppIcon name="manuscript" size={25}/>{t.title}</h2>
     <p id="docx-preview-subtitle" className="source-note">{name.slice(37)} · {t.intro}</p>
     {error&&<p role="alert" className="form-error">{error}</p>}
     {!error&&!preview&&<p role="status" className="source-note">
       {stage==='reading'?t.reading:t.analysing}</p>}
     {preview&&<>
       <p className="docx-review-status" role="status"><AppIcon name="shield"/>{t.subtitle}</p>
       <p className="source-note">{fmt(t.count,{
         count:preview.blocks.length,chars:preview.blocks.reduce((n,b)=>n+b.text.length,0)})}</p>
       {editable&&preview.blocks.length>0&&<a href="#docx-complete-title" className="docx-jump-import"><AppIcon name="chapter" size={17}/>{t.goImport}</a>}
       <div className="docx-preview-article" ref={articleRef}>
         {!preview.blocks.length?<p>{t.empty}</p>:
           visible.map((block,i)=>structuredPreview(block,page*PREVIEW_PAGE_SIZE+i))}
       </div>
       {pages>1&&<div className="docx-page-actions" role="group" aria-label={t.page}>
         <button className="text-button" type="button" disabled={page===0}
           onClick={()=>jump(page-1)}>{t.previous}</button>
         <span role="status">{fmt(t.page,{page:page+1,pages})}</span>
         <button className="text-button" type="button" disabled={page===pages-1}
           onClick={()=>jump(page+1)}>{t.next}</button>
       </div>}
       {report&&<DocxReviewReportPanel report={report} locale={locale} warningLabel={code=>t[code as Warning]??code}/>}
       {editable&&preview.blocks.length>0&&
         <DocxCompleteImportPanel bookId={bookId} name={name} preview={preview}
           onBusyChange={setImportBusy}/>}
     </>}
   </section>
 </div>;
}
