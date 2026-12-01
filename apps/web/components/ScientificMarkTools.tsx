'use client';
import type {Editor} from '@tiptap/core';
import {useEditorState} from '@tiptap/react';
import {TEXT_COLORS,HIGHLIGHT_COLORS,SCIENTIFIC_SYMBOLS} from '@bookstudio/domain';
import {useAppPreferences} from './AppPreferences';
import {useToast} from './ToastProvider';
import AppIcon from './AppIcon';
export function ScientificMarkTools({editor}:{editor:Editor}){
 const {locale}=useAppPreferences(),{notify}=useToast(),fr=locale==='fr';
 const state=useEditorState({editor,selector:({editor:e})=>({
  allowed:!!e&&e.isEditable&&!e.isActive('codeBlock')&&!e.isActive('code'),
  color:e?.getAttributes('editorialColor').color??'',highlight:e?.getAttributes('editorialHighlight').color??'',
  sup:e?.isActive('superscript')??false,sub:e?.isActive('subscript')??false
 })});
 const allowed=state?.allowed??false;
 function warn(){notify({tone:'warning',title:fr?'Marque indisponible':'Mark unavailable',detail:fr?'Sélectionnez du texte éditable hors bloc de code.':'Select editable text outside a code block.',key:'scientific-mark'});}
 function palette(name:'editorialColor'|'editorialHighlight',value:string){
  if(!allowed)return warn();
  const chain=editor.chain().focus();
  if(!(value?chain.setMark(name,{color:value}).run():chain.unsetMark(name).run()))warn();
 }
 function script(name:'superscript'|'subscript'){
  if(!allowed)return warn();
  const other=name==='superscript'?'subscript':'superscript';
  if(!editor.chain().focus().unsetMark(other).toggleMark(name).run())warn();
 }
 const names:Record<string,string>=fr?{ink:'Encre',red:'Rouge',blue:'Bleu',green:'Vert',purple:'Violet',yellow:'Jaune',cyan:'Cyan',pink:'Rose'}:{ink:'Ink',red:'Red',blue:'Blue',green:'Green',purple:'Purple',yellow:'Yellow',cyan:'Cyan',pink:'Pink'};
 return <div className="ribbon-group"><div className="table-ribbon-controls science-tools">
  <label className="ribbon-select-label" title={fr?'Couleur':'Color'}><AppIcon name="textColor" size={19} className="app-icon ribbon-color-icon" data-swatch={state?.color??''}/><span className="sr-only">{fr?'Couleur':'Color'}</span><select disabled={!allowed} value={state?.color??''} onChange={e=>palette('editorialColor',e.target.value)}><option value="">{fr?'Par défaut':'Default'}</option>{Object.keys(TEXT_COLORS).map(v=><option key={v} value={v}>{names[v]}</option>)}</select></label>
  <label className="ribbon-select-label" title={fr?'Surlignage':'Highlight'}><AppIcon name="highlight" size={19} className="app-icon ribbon-highlight-icon" data-swatch={state?.highlight??''}/><span className="sr-only">{fr?'Surlignage':'Highlight'}</span><select disabled={!allowed} value={state?.highlight??''} onChange={e=>palette('editorialHighlight',e.target.value)}><option value="">{fr?'Aucun':'None'}</option>{Object.keys(HIGHLIGHT_COLORS).map(v=><option key={v} value={v}>{names[v]}</option>)}</select></label>
  <button type="button" aria-label={fr?'Exposant':'Superscript'} title={fr?'Exposant':'Superscript'} aria-pressed={state?.sup??false} className={'ribbon-tool'+(state?.sup?' is-active':'')} disabled={!allowed} onMouseDown={e=>e.preventDefault()} onClick={()=>script('superscript')}><AppIcon name="superscript" size={19}/></button>
  <button type="button" aria-label={fr?'Indice':'Subscript'} title={fr?'Indice':'Subscript'} aria-pressed={state?.sub??false} className={'ribbon-tool'+(state?.sub?' is-active':'')} disabled={!allowed} onMouseDown={e=>e.preventDefault()} onClick={()=>script('subscript')}><AppIcon name="subscript" size={19}/></button>
 </div><small>{fr?'MARQUES SCIENTIFIQUES':'SCIENTIFIC MARKS'}</small></div>;
}
export function ScientificSymbolTools({editor}:{editor:Editor}){
 const {locale}=useAppPreferences(),{notify}=useToast(),fr=locale==='fr';
 return <div className="ribbon-group"><div className="table-ribbon-controls science-tools">
 <label className="ribbon-select-label" title={fr?'Symbole':'Symbol'}><AppIcon name="symbol" size={21}/><span className="sr-only">{fr?'Symbole':'Symbol'}</span><select value="" disabled={!editor.isEditable} onChange={e=>{
  const symbol=SCIENTIFIC_SYMBOLS.find(s=>s===e.target.value);
  if(symbol&&editor.isEditable&&!editor.chain().focus().insertContent({type:'text',text:symbol}).run())
   notify({tone:'warning',title:fr?'Symbole non inséré':'Symbol not inserted',detail:fr?'Placez le curseur dans un bloc de texte.':'Place the cursor in a text block.',key:'symbol-invalid'});
 }}><option value="">{fr?'Insérer…':'Insert…'}</option>{SCIENTIFIC_SYMBOLS.map(s=><option key={s} value={s}>{s}</option>)}</select></label>
 </div><small>{fr?'CARACTÈRES SPÉCIAUX':'SPECIAL CHARACTERS'}</small></div>;
}
