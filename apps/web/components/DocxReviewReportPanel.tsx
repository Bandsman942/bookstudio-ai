'use client';
import {useEffect,useState} from 'react';
import type {DocxLocation,DocxReviewReport} from '../lib/docx-review-report';

const copy={
 fr:{title:'Rapport de revue DOCX',intro:'Inventaire des blocs extraits, après découpage. Les occurrences comptent les signalements des contrôles, pas tous les éléments affectés. Les repères désignent la structure du fichier, pas des pages Word. Pages et chapitres source non mesurés.',
  counts:['Blocs racine','Paragraphes racine','Titres racine','Tableaux','Lignes de tableaux','Cellules ancrées','Paragraphes de cellules','Emplacements de grille','Éléments de listes','Continuations de listes','Plages de liens','Références de notes','Plages de formatage','Caractères de texte (UTF-16)','Caractères des corps de notes (UTF-16)'],
  hash:'Empreinte SHA-256 du fichier source',unavailable:'Indisponible dans ce navigateur',download:'Télécharger le rapport JSON',downloadUnavailable:'Export local indisponible dans ce navigateur.',
  privacy:'Rapport local à cet aperçu, sans texte, URL ni nom du manuscrit. Non enregistré sur le serveur. Il ne valide ni la fidélité, ni la sécurité antivirus, ni la publication.',
  occurrences:'signalements',locations:'Repères source',limited:'Échantillon limité à 16 repères pour ce code.',
  parts:{package:'Archive',document:'Document',styles:'Styles',numbering:'Numérotation',relationships:'Relations',footnotes:'Notes de bas de page'},
  block:'élément source',row:'ligne source',cell:'cellule source',paragraph:'paragraphe source',
  previous:'Diagnostics précédents',next:'Diagnostics suivants',page:'Diagnostics',of:'sur',none:'Aucun avertissement émis. Une comparaison humaine avec l’original reste requise.'},
 en:{title:'DOCX review report',intro:'Inventory of extracted blocks after segmentation. Occurrences count warnings raised by checks, not all affected elements. Locations refer to the file structure, not Word pages. Source pages and chapters are not measured.',
  counts:['Root blocks','Root paragraphs','Root headings','Tables','Table rows','Anchor cells','Cell paragraphs','Grid slots','List items','List continuations','Link ranges','Note references','Format ranges','Text characters (UTF-16)','Note body characters (UTF-16)'],
  hash:'Source file SHA-256',unavailable:'Unavailable in this browser',download:'Download JSON report',downloadUnavailable:'Local export unavailable in this browser.',
  privacy:'Report local to this preview, without manuscript text, URLs or filename. Not stored on the server. It does not validate fidelity, antivirus security or publication.',
  occurrences:'warnings',locations:'Source locations',limited:'Sample limited to 16 locations for this code.',
  parts:{package:'Archive',document:'Document',styles:'Styles',numbering:'Numbering',relationships:'Relationships',footnotes:'Footnotes'},
  block:'source element',row:'source row',cell:'source cell',paragraph:'source paragraph',
  previous:'Previous diagnostics',next:'Next diagnostics',page:'Diagnostics',of:'of',none:'No warnings emitted. A human comparison with the original is still required.'}
} as const;
const fields=['rootBlocks','paragraphBlocks','headingBlocks','tables','rows','cells','cellParagraphBlocks','tableSlots','listItems','listContinuations','linkRanges','noteReferences','formatSpans','textCharacters','noteBodyCharacters'] as const;
const PAGE_SIZE=8;
export default function DocxReviewReportPanel({report,locale,warningLabel}:{report:DocxReviewReport;locale:'fr'|'en';warningLabel:(code:string)=>string}){
 const t=copy[locale],[page,setPage]=useState(0),[download,setDownload]=useState<{report:DocxReviewReport;url:string}|null>(null);
 useEffect(()=>{
  setPage(0);
  if(typeof URL.createObjectURL!=='function')return;
  let url:string;
  try{url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));}
  catch{return;}
  setDownload({report,url});
  return ()=>URL.revokeObjectURL(url);
 },[report]);
 const pages=Math.max(1,Math.ceil(report.diagnostics.length/PAGE_SIZE)),current=Math.min(page,pages-1);
 function location(p:DocxLocation){
  return [t.parts[p.part],...(['block','row','cell','paragraph'] as const).flatMap(k=>p[k]===undefined?[]:[t[k]+' '+p[k]])].join(' · ');
 }
 return <section className="docx-review-report" aria-label={t.title}>
  <h3>{t.title}</h3><p className="source-note">{t.intro}</p>
  <dl className="docx-report-inventory">{fields.map((field,i)=><div key={field}><dt>{t.counts[i]}</dt><dd>{report.inventory[field]}</dd></div>)}</dl>
  <p>{t.hash}: <code className="docx-report-hash">{report.source.sha256??t.unavailable}</code></p>
  {download?.report===report?<a className="text-button" href={download.url} download="bookstudio-docx-review.json">{t.download}</a>:<p className="source-note">{t.downloadUnavailable}</p>}
  <p className="source-note">{t.privacy}</p>
  {!report.diagnostics.length?<p>{t.none}</p>:<ul>{report.diagnostics.slice(current*PAGE_SIZE,(current+1)*PAGE_SIZE).map(d=><li key={d.code}>
   <p>{warningLabel(d.code)} <small>({d.emissions} {t.occurrences})</small></p>
   <details><summary>{t.locations} · {d.code}</summary><ul>{d.locations.map((p,i)=><li key={i}>{location(p)}</li>)}</ul>{d.locationSamplesLimited&&<p>{t.limited}</p>}</details>
  </li>)}</ul>}
  {pages>1&&<div className="docx-page-actions" role="group" aria-label={t.page}>
   <button type="button" className="text-button" disabled={current===0} onClick={()=>setPage(current-1)}>{t.previous}</button>
   <span role="status">{t.page} {current+1} {t.of} {pages}</span>
   <button type="button" className="text-button" disabled={current===pages-1} onClick={()=>setPage(current+1)}>{t.next}</button>
  </div>}
 </section>;
}
