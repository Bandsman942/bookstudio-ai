'use client';

import {useEffect,useState} from 'react';
import {useEditorState} from '@tiptap/react';
import type {useEditor} from '@tiptap/react';
import {safeExternalHref} from '@bookstudio/domain';
import {useAppPreferences} from './AppPreferences';
import AppIcon, {type AppIconName} from './AppIcon';
import TableTools from './TableTools';
import FontSizeTools from './FontSizeTools';
import FontFamilyTools from './FontFamilyTools';
import {canInsertPageBreak,pageBreakTransaction} from '@/lib/page-break-extension';
import EditorialNoteTools from './EditorialNoteTools';
import ParagraphLayoutTools from './ParagraphLayoutTools';
import {ScientificMarkTools,ScientificSymbolTools} from './ScientificMarkTools';

type Editor=NonNullable<ReturnType<typeof useEditor>>;
type ViewControls={paged:boolean;onPage:()=>void;onEdit:()=>void;focus:boolean;onFocus:()=>void;left:boolean;onLeft:()=>void;right:boolean;onRight:()=>void};
type Props={editor:Editor|null;canEdit:boolean;view?:ViewControls};
type RibbonTab='home'|'insert'|'view';
type Command='bold'|'italic'|'underline'|'strike'|'code'|
  'bullet'|'ordered'|'quote'|'codeBlock'|'divider'|'hardBreak'|
  'clear'|'undo'|'redo'|'unlink';

/** Word-inspired editing ribbon, using Tiptap v3 StarterKit only.
 * All commands preserve content through the existing autosave transaction.
 * Table commands rely on the validated document and export pipeline; images remain deferred.
 */
export default function EditorRibbon({editor,canEdit,view}:Props){
  const {t,locale}=useAppPreferences(),fr=locale==='fr';
  const [tab,setTab]=useState<RibbonTab>(canEdit?'home':'view');
  const [linkDialog,setLinkDialog]=useState(false);
  const [linkValue,setLinkValue]=useState('');
  const [linkError,setLinkError]=useState('');
  const current=useEditorState({
    editor,
    selector:({editor:instance})=>({
      paragraph:instance?.isActive('paragraph')??false,
      h1:instance?.isActive('heading',{level:1})??false,
      h2:instance?.isActive('heading',{level:2})??false,
      h3:instance?.isActive('heading',{level:3})??false,
      bold:instance?.isActive('bold')??false,
      italic:instance?.isActive('italic')??false,
      underline:instance?.isActive('underline')??false,
      strike:instance?.isActive('strike')??false,
      code:instance?.isActive('code')??false,
      bullet:instance?.isActive('bulletList')??false,
      ordered:instance?.isActive('orderedList')??false,
      quote:instance?.isActive('blockquote')??false,
      codeBlock:instance?.isActive('codeBlock')??false,
      link:instance?.isActive('link')??false,
      undo:instance?.can().undo()??false,
      redo:instance?.can().redo()??false,
      pageBreak:instance?canInsertPageBreak(instance.state):false,
    })
  });
  const active=current??{
    paragraph:false,h1:false,h2:false,h3:false,bold:false,italic:false,
    underline:false,strike:false,code:false,bullet:false,ordered:false,
    quote:false,codeBlock:false,link:false,undo:false,redo:false,pageBreak:false
  };
  useEffect(()=>{
    if(!linkDialog)return;
    function onKey(event:KeyboardEvent){if(event.key==='Escape'){setLinkDialog(false);setLinkError('');}}
    document.addEventListener('keydown',onKey);
    return ()=>document.removeEventListener('keydown',onKey);
  },[linkDialog]);

  function setParagraphStyle(style:string){
    if(!editor||!canEdit||!editor.isEditable)return;
    const chain=editor.chain().focus();
    if(style==='normal')chain.setParagraph().run();
    else if(style==='h1')chain.setHeading({level:1}).run();
    else if(style==='h2')chain.setHeading({level:2}).run();
    else if(style==='h3')chain.setHeading({level:3}).run();
  }
  function execute(command:Command){
    if(!editor||!canEdit||!editor.isEditable)return;
    const chain=editor.chain().focus();
    switch(command){
      case 'bold':chain.toggleBold().run();break;
      case 'italic':chain.toggleItalic().run();break;
      case 'underline':chain.toggleUnderline().run();break;
      case 'strike':chain.toggleStrike().run();break;
      case 'code':chain.toggleCode().run();break;
      case 'bullet':chain.toggleBulletList().run();break;
      case 'ordered':chain.toggleOrderedList().run();break;
      case 'quote':chain.toggleBlockquote().run();break;
      case 'codeBlock':chain.toggleCodeBlock().run();break;
      case 'divider':chain.setHorizontalRule().run();break;
      case 'hardBreak':chain.setHardBreak().run();break;
      case 'clear':chain.unsetAllMarks().clearNodes().run();break;
      case 'undo':chain.undo().run();break;
      case 'redo':chain.redo().run();break;
      case 'unlink':chain.unsetLink().run();break;
    }
  }
  function openLink(){
    if(!editor||!canEdit||!editor.isEditable)return;
    setLinkValue(String(editor.getAttributes('link')?.href??''));
    setLinkError('');setTab('insert');setLinkDialog(true);
  }
  function saveLink(event:React.FormEvent){
    event.preventDefault();
    const url=safeExternalHref(linkValue.trim());
    if(!url){setLinkError(t('editor.toolbar.linkInvalid'));return;}
    if(!editor||!canEdit||!editor.isEditable)return;
    if(editor.state.selection.empty){
      // No selection: insert visible link text (rather than a zero-width mark).
      editor.chain().focus().insertContent({
        type:'text',text:url,marks:[{type:'link',attrs:{href:url}}]
      }).run();
    }else{
      editor.chain().focus().extendMarkRange('link').setLink({href:url}).run();
    }
    setLinkDialog(false);setLinkError('');
  }
  const item=(command:Command,label:string,glyph:AppIconName,pressed?:boolean,extra?:string)=>
    <button type="button" className={'ribbon-tool'+(pressed?' is-active':'')}
      aria-label={label} title={label+(extra?' · '+extra:'')}
      aria-pressed={pressed} disabled={!editor||!canEdit||!editor.isEditable||(command==='undo'&&!active.undo)||(command==='redo'&&!active.redo)||(command==='unlink'&&!active.link)}
      onMouseDown={event=>event.preventDefault()}
      onClick={()=>execute(command)}><AppIcon name={glyph} size={19}/></button>;

  if(!canEdit&&!view)return null;
  const shownTab=(!canEdit||view?.paged)?'view':tab;
  const pageBreak=()=>{if(!editor||!canEdit||!editor.isEditable||view?.paged)return;try{editor.view.dispatch(pageBreakTransaction(editor.state));editor.view.focus();}catch{}};
  const viewTool=(name:AppIconName,label:string,action:()=>void,pressed?:boolean,disabled=false)=><button type="button" className={'ribbon-tool'+(pressed?' is-active':'')} title={label} aria-label={label} aria-pressed={pressed} disabled={disabled} onMouseDown={e=>e.preventDefault()} onClick={action}><AppIcon name={name} size={19}/></button>;
  return <div className="ribbon" aria-label={t('editor.editorTitle')}>
    <div className="ribbon-tabs" role="tablist" aria-label={t('editor.editorTitle')} onKeyDown={event=>{
      if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
      event.preventDefault();const tabs:RibbonTab[]=!canEdit||view?.paged?['view']:view?['home','insert','view']:['home','insert'];const i=tabs.indexOf(shownTab);const next=event.key==='Home'?tabs[0]:event.key==='End'?tabs[tabs.length-1]:tabs[(i+(event.key==='ArrowLeft'?tabs.length-1:1))%tabs.length];
      setTab(next);document.getElementById('ribbon-tab-'+next)?.focus();
    }}>
      {canEdit&&!view?.paged&&<><button type="button" role="tab" id="ribbon-tab-home"
        tabIndex={tab==='home'?0:-1} aria-selected={tab==='home'} aria-controls="ribbon-panel-home"
        className={tab==='home'?'is-active':''}
        onClick={()=>setTab('home')}><AppIcon name="edit" size={15}/>{t('editor.toolbar.home')}</button>
      <button type="button" role="tab" id="ribbon-tab-insert"
        tabIndex={tab==='insert'?0:-1} aria-selected={tab==='insert'} aria-controls="ribbon-panel-insert"
        className={tab==='insert'?'is-active':''}
        onClick={()=>setTab('insert')}><AppIcon name="plus" size={15}/>{t('editor.toolbar.insert')}</button></>}
      {view&&<button type="button" role="tab" id="ribbon-tab-view" tabIndex={shownTab==='view'?0:-1} aria-selected={shownTab==='view'} aria-controls="ribbon-panel-view" className={shownTab==='view'?'is-active':''} onClick={()=>setTab('view')}><AppIcon name="view" size={15}/>{fr?'Affichage':'View'}</button>}
      <span className="ribbon-hint">{t('editor.toolbar.tip')}</span>
    </div>
    {shownTab==='home'?<div className="ribbon-scroll" role="tabpanel" id="ribbon-panel-home" aria-labelledby="ribbon-tab-home">
      <div className="ribbon-group">
        <label className="ribbon-style-label" title={t('editor.toolbar.styles')}>
          <AppIcon name="styles" size={19}/><span className="sr-only">{t('editor.toolbar.styles')}</span>
          <select disabled={!editor||!editor.isEditable} className="ribbon-style"
            aria-label={t('editor.toolbar.styles')}
            value={active.h1?'h1':active.h2?'h2':active.h3?'h3':'normal'}
            onChange={event=>setParagraphStyle(event.target.value)}>
            <option value="normal">{t('editor.toolbar.normal')}</option>
            <option value="h1">{t('editor.toolbar.heading1')}</option>
            <option value="h2">{t('editor.toolbar.heading2')}</option>
            <option value="h3">{t('editor.toolbar.heading3')}</option>
          </select>
        </label>
        <small>{t('editor.toolbar.styles')}</small>
      </div>
      <div className="ribbon-group">{editor&&<div className="ribbon-font-selects"><FontFamilyTools editor={editor}/><FontSizeTools editor={editor}/></div>}<div className="ribbon-tools ribbon-font-tools">
        {item('bold',t('editor.toolbar.bold'),'bold',active.bold,'Ctrl/Cmd+B')}
        {item('italic',t('editor.toolbar.italic'),'italic',active.italic,'Ctrl/Cmd+I')}
        {item('underline',t('editor.toolbar.underline'),'underline',active.underline,'Ctrl/Cmd+U')}
        {item('strike',t('editor.toolbar.strike'),'strike',active.strike)}
        {item('code',t('editor.toolbar.code'),'code',active.code)}
      </div><small>{t('editor.toolbar.font')}</small></div>
      {editor&&<ScientificMarkTools editor={editor}/>}
      <div className="ribbon-group"><div className="ribbon-tools ribbon-tools-grid">
        {item('bullet',t('editor.toolbar.bullet'),'bullet',active.bullet)}
        {item('ordered',t('editor.toolbar.ordered'),'ordered',active.ordered)}
        {item('quote',t('editor.toolbar.quote'),'quote',active.quote)}
        {item('codeBlock',t('editor.toolbar.codeBlock'),'codeBlock',active.codeBlock)}
      </div><small>{t('editor.toolbar.paragraph')}</small></div>
      {editor&&<ParagraphLayoutTools editor={editor}/>}
      <div className="ribbon-group"><div className="ribbon-tools">
        {item('clear',t('editor.toolbar.clear'),'clear')}
        {item('undo',t('editor.toolbar.undo'),'undo')}
        {item('redo',t('editor.toolbar.redo'),'redo')}
      </div><small>{t('editor.toolbar.history')}</small></div>
    </div>:shownTab==='insert'?<div className="ribbon-scroll" role="tabpanel" id="ribbon-panel-insert" aria-labelledby="ribbon-tab-insert">
      <div className="ribbon-group"><div className="ribbon-tools ribbon-tools-grid">
        <button type="button" className={'ribbon-tool'+(active.link?' is-active':'')}
          aria-label={t('editor.toolbar.link')} title={t('editor.toolbar.link')}
          aria-pressed={active.link} disabled={!editor||!canEdit||!editor.isEditable} onMouseDown={event=>event.preventDefault()} onClick={openLink}><AppIcon name="link" size={19}/></button>
        {item('unlink',t('editor.toolbar.unlink'),'unlink')}
        {item('divider',t('editor.toolbar.divider'),'divider')}
        {item('hardBreak',t('editor.toolbar.hardBreak'),'hardBreak')}
        {viewTool('pageBreak',fr?'Saut de page (Ctrl/Cmd+Entrée)':'Page break (Ctrl/Cmd+Enter)',pageBreak,undefined,!active.pageBreak||!canEdit||!editor?.isEditable)}
      </div><small>{t('editor.toolbar.insertHelp')}</small></div>
      {editor&&<TableTools editor={editor}/>}
      {editor&&<ScientificSymbolTools editor={editor}/>}
      {editor&&<EditorialNoteTools editor={editor} canEdit={canEdit}/>}
      <p className="ribbon-explain">{t('editor.toolbar.notWord')}</p>
    </div>:view?<div className="ribbon-scroll" role="tabpanel" id="ribbon-panel-view" aria-labelledby="ribbon-tab-view">
      <div className="ribbon-group"><div className="ribbon-tools">{viewTool('edit',fr?'Édition continue':'Continuous editing',view.onEdit,!view.paged,!view.paged)}{viewTool('page',fr?'Aperçu paginé A4':'A4 page preview',view.onPage,view.paged,view.paged)}</div><small>{fr?'Vues':'Views'}</small></div>
      <div className="ribbon-group"><div className="ribbon-tools">{viewTool('focus',fr?'Concentration':'Focus mode',view.onFocus,view.focus)}{viewTool('panelLeft',fr?'Navigation gauche':'Left navigation',view.onLeft,view.left)}{viewTool('panelRight',fr?'Intelligence éditoriale':'Editorial insights',view.onRight,view.right)}</div><small>{fr?'Panneaux':'Panels'}</small></div>
      {canEdit&&<div className="ribbon-group"><div className="ribbon-tools">{viewTool('pageBreak',fr?'Saut de page (Ctrl/Cmd+Entrée)':'Page break (Ctrl/Cmd+Enter)',pageBreak,undefined,view.paged||!active.pageBreak||!editor?.isEditable)}</div><small>{fr?'Pagination':'Pagination'}</small></div>}
      <p className="ribbon-explain">{fr?'Aperçu PDF de la révision enregistrée · nombre réel de pages A4.':'Saved revision PDF preview · actual A4 page count.'}</p>
    </div>:null}
    {linkDialog&&<div className="modal-backdrop" onMouseDown={event=>{if(event.target===event.currentTarget)setLinkDialog(false);}}>
      <form className="modal" role="dialog" aria-modal="true" aria-label={t('editor.toolbar.link')}
        onSubmit={saveLink}>
        <button type="button" className="close" aria-label={t('common.close')} onClick={()=>setLinkDialog(false)}>×</button>
        <div className="eyebrow">{t('editor.toolbar.insert')}</div>
        <h2>{t('editor.toolbar.link')}</h2>
        <label>{t('editor.toolbar.linkUrl')}
          <input autoFocus value={linkValue} onChange={event=>setLinkValue(event.target.value)}
            maxLength={2048} type="url" placeholder={t('editor.toolbar.linkPlaceholder')}/>
        </label>
        {linkError&&<p role="alert" className="form-error">{linkError}</p>}
        <button type="submit" className="button full">{t('editor.toolbar.linkConfirm')}</button>
        <button type="button" className="text-button" onClick={()=>setLinkDialog(false)}>{t('common.cancel')}</button>
      </form>
    </div>}
  </div>;
}
