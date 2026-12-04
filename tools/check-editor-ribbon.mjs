import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const read=name=>fs.readFileSync(path.join(process.cwd(),name),'utf8');
const ribbon=read('apps/web/components/EditorRibbon.tsx');
const studio=read('apps/web/components/StudioEditor.tsx');
const domain=read('packages/domain/src/index.ts');
const docx=read('apps/web/lib/docx-export.ts');
const pdf=read('apps/web/lib/pdf-export.ts');
const css=read('apps/web/app/styles.css');
for(const marker of [
  'useEditorState','role="tablist"','role="tab"','role="tabpanel"',
  'aria-pressed={pressed}','aria-label={label}','toggleBold','toggleItalic',
  'toggleUnderline','toggleStrike','toggleOrderedList','toggleBulletList',
  'toggleCodeBlock','toggleBlockquote','setHorizontalRule','setHardBreak',
  'unsetAllMarks','setLink','unsetLink','safeExternalHref'
])assert.ok(ribbon.includes(marker),'Missing accessible ribbon contract: '+marker);
assert.ok(studio.includes('<EditorRibbon editor={editor} canEdit={canEdit} view='));
assert.ok(!studio.includes('className="toolbar"'),'Old scattered toolbar still mounted');
assert.ok(studio.includes('autolink:false')&&studio.includes('linkOnPaste:false'),
  'Safe links must only be inserted by an explicit command');
assert.ok(domain.includes('DOCUMENT_UNSAFE_LINK'),'Missing server-side URI validation');
assert.ok(docx.includes('TargetMode="External"'),'Missing DOCX relationship');
assert.ok(docx.includes('w:hyperlink r:id'),'Missing DOCX hyperlink run');
assert.ok(pdf.includes('underline:flags.has')||pdf.includes('underline:span.flags.has'),
  'PDF must support underlines for Unicode-rich spans');
for(const marker of ['.ribbon-tabs','.ribbon-scroll','.ribbon-tool:focus-visible',
  'background:var(--surface)','@media(max-width:760px)'])
  assert.ok(css.includes(marker),'Missing responsive dark-theme ribbon style '+marker);
for(const pathName of [
  'docs/design/EDITOR-RIBBON.md','docs/qa/E2E-EDITOR-RIBBON.md',
  'apps/web/lib/editor-export.test.mjs'
])assert.ok(fs.existsSync(path.join(process.cwd(),pathName)),'Missing QA artifact '+pathName);
console.log('Rich editor ribbon structural/security contracts passed.');

/* v0.48 visual/accessibility contract: all actual toolbar actions use the
 * shared icon dictionary, not emoji or text stand-ins. Browser QA is separate. */
const iconSource=read('apps/web/components/AppIcon.tsx');
const table=read('apps/web/components/TableTools.tsx');
const layout=read('apps/web/components/ParagraphLayoutTools.tsx');
const marks=read('apps/web/components/ScientificMarkTools.tsx');
const notes=read('apps/web/components/EditorialNoteTools.tsx');
for(const name of ['bold','italic','underline','strike','code','bullet','ordered','quote','codeBlock','clear','undo','redo','link','unlink','divider','hardBreak','styles','alignLeft','alignCenter','alignRight','alignJustify','indent','lineSpacing','textColor','highlight','superscript','subscript','symbol','table','rowAbove','rowBelow','columnLeft','columnRight','rowDelete','columnDelete','cellMerge','cellSplit','tableHeader','tableDelete','note','noteAdd'])
 assert.ok(iconSource.includes('  '+name+':<>'),'Missing SVG icon '+name);
assert.ok(iconSource.includes('aria-hidden="true"')&&iconSource.includes('focusable="false"'));
for(const marker of ['<AppIcon name={glyph}','instance?.can().undo()','instance?.can().redo()','nextRibbonTab','tabIndex={shownTab===','!editor.isEditable','<AppIcon name="link"'])
 assert.ok(ribbon.includes(marker),'Missing icon ribbon behavior '+marker);
assert.ok(!ribbon.includes('🔗')&&!ribbon.includes('>{glyph}</button>'),'Old glyph/emoji button still present');
for(const [cmd,icon] of Object.entries({addRowBefore:'rowAbove',addRowAfter:'rowBelow',addColumnBefore:'columnLeft',addColumnAfter:'columnRight',deleteRow:'rowDelete',deleteColumn:'columnDelete',mergeCells:'cellMerge',splitCell:'cellSplit',toggleHeaderRow:'tableHeader',deleteTable:'tableDelete'}))
 assert.ok(table.includes("'"+icon+"',"+cmd),'Table command/icon pair missing '+cmd);
for(const marker of ['aria-label={label}','title={label}','<AppIcon name={icon}','assertValidDocument','disabled={!editor.isEditable||!selected.inside}'])
 assert.ok(table.includes(marker),'Missing table contract '+marker);
for(const marker of ['PARAGRAPH_ALIGNMENTS.map','aria-pressed={!selection?.mixed.textAlign&&layout?.textAlign===v}','textAlign:null','<AppIcon name={alignIcons[v]}','firstLineIndent','lineSpacing','Réinitialiser la typographie'])
 assert.ok(layout.includes(marker),'Missing paragraph action '+marker);
for(const marker of ['<AppIcon name="superscript"','<AppIcon name="subscript"','<AppIcon name="textColor"','<AppIcon name="highlight"','<AppIcon name="symbol"','data-swatch=','aria-pressed='])
 assert.ok(marks.includes(marker),'Missing scientific mark icon '+marker);
assert.ok(notes.includes('<AppIcon name="noteAdd"')&&notes.includes('aria-label={fr?\'Ajouter une note\':\'Add note\'}')&&notes.includes('noteTransaction'));
for(const marker of ['.ribbon-tools-grid','grid-template-rows:repeat(2,32px)','grid-template-rows:repeat(2,44px)','(pointer:coarse)','overflow-x:auto','[aria-pressed="true"]','var(--menu-focus)','var(--surface-hover)'])
 assert.ok(css.includes(marker),'Missing responsive icon ribbon style '+marker);
console.log('Professional SVG ribbon coverage, accessible controls and responsive groups passed.');

const sizeTools=read('apps/web/components/FontSizeTools.tsx');
assert.ok(ribbon.includes('<FontSizeTools editor={editor}/>'));
for(const marker of ['EDITORIAL_FONT_SIZES.map','fontSizeTransaction','selectedFontSize','aria-label={label}','selected?.mixed','editor.isEditable'])
 assert.ok(sizeTools.includes(marker),'Font size ribbon missing '+marker);
assert.ok(css.includes('[data-editorial-font-size="36"]{font-size:36pt}'));
console.log('Bounded font-size ribbon contract passed.');

const familyTools=read('apps/web/components/FontFamilyTools.tsx');assert.ok(ribbon.includes('<FontFamilyTools editor={editor}/>'));for(const marker of ['EDITORIAL_FONT_FAMILIES','fontFamilyTransaction','selectedFontFamily','aria-label={label}','editor.isEditable'])assert.ok(familyTools.includes(marker));assert.ok(css.includes('[data-editorial-font-family="noto"]'));console.log('Bounded font-family ribbon contract passed.');

for(const marker of ['EDITORIAL_PARAGRAPH_STYLES','selectedEditorialStyle','changeEditorialStyle','aria-label={roleLabel}'])assert.ok(layout.includes(marker),'Missing academic style control '+marker);assert.ok(css.includes('[data-editorial-paragraph-style="caption"]'));console.log('Named academic paragraph style contract passed.');

assert.ok(layout.includes('Légende de tableau numérotée'));for(const marker of ['[data-table-caption-number]','[data-table-caption-orphan]'])assert.ok(css.includes(marker),'Missing table caption projection '+marker);console.log('Table caption decoration contract passed.');

assert.ok(layout.includes('Équation textuelle numérotée'));assert.ok(css.includes('[data-equation-number]'));assert.ok(css.includes('[data-editorial-paragraph-style="equation"]'));console.log('Numbered linear equation style contract passed.');

const resource=read('apps/web/components/StudioResourcePanel.tsx');
const registry=read('apps/web/components/BookMediaRegistry.tsx');
const snapshot=read('apps/web/components/SnapshotsPanel.tsx');
const findPanel=read('apps/web/components/ChapterFindReplacePanel.tsx');
for(const marker of ['availableRibbonTabs','nextRibbonTab','ribbon-panel-file','ribbon-panel-layout','ribbon-panel-references','ribbon-panel-review','workspace.onResource','workspace.onHistory','workspace.onFind','workspace.onComments','workspace.onInventory'])assert.ok(ribbon.includes(marker),'Missing integrated ribbon command '+marker);
for(const marker of ['<BookMediaRegistry','<BookSourceFiles','<SnapshotsPanel','allowRestore={false}','canCreateNow={canCreateNow}'])assert.ok(resource.includes(marker),'Missing reused book workflow '+marker);
assert.ok(studio.includes('resourceBlockedRef.current')&&studio.includes('onActivityChange={onResourceActivity}'));
assert.ok(studio.includes('hidden={paged||!!resource}')&&studio.includes('editor.setEditable(canEdit&&!paged&&!resource,false)')&&studio.includes('chapterSettled()'));
assert.ok(snapshot.includes('if(!editable||!allowRestore||busy)return;')&&snapshot.includes('if(canCreateNow&&!canCreateNow())'));
assert.ok(findPanel.includes('if(!available)return;')&&findPanel.includes('openRequest.sequence!==handled.current'));
assert.ok(registry.includes('if(autoOpen)void load(null)')&&ribbon.includes('Insertion d’images binaires non disponible.'));
assert.ok(css.includes('.ribbon-tabs{overflow-x:auto;')&&css.includes('.studio-resource-body{flex:1 1 0;min-height:0;overflow:auto;'));
console.log('Seven-tab integrated Word-like command surface and saved-document resource guards passed.');

for(const marker of ['selection.count','selection?.mixed.firstLineIndent','selection?.mixed.lineSpacing','role?.mixed'])assert.ok(layout.includes(marker),'Missing multi-paragraph ribbon contract '+marker);
