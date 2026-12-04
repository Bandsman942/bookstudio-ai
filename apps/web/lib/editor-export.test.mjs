import test from 'node:test';
import assert from 'node:assert/strict';
import {unzipSync,strFromU8} from 'fflate';
import {renderDocx,renderMarkdown} from './docx-export.ts';
import {renderReadingPdf,checkReadingPdf,assertPdfPreflightBudget} from './pdf-export.ts';

const document={
  type:'doc',
  content:[
    {type:'heading',attrs:{level:3},content:[{type:'text',text:'Sources'}]},
    {type:'paragraph',content:[
      {type:'text',text:'source officielle',marks:[
        {type:'underline'},
        {type:'link',attrs:{href:'https://example.org/article?l=fr&ref=1'}}
      ]},
      {type:'text',text:' et contexte',marks:[{type:'bold'}]}
    ]}
  ]
};

test('DOCX export contains valid external relationship and underlined run',()=>{
  const zip=unzipSync(renderDocx('Mon livre',[{title:'Chapitre 1',content:document}]));
  const xml=strFromU8(zip['word/document.xml']);
  const rels=strFromU8(zip['word/_rels/document.xml.rels']);
  assert.match(xml,/<w:hyperlink r:id="rId2">/);
  assert.match(xml,/<w:u w:val="single"\/>/);
  assert.match(xml,/<w:pStyle w:val="Heading3"\/>/);
  assert.match(rels,/Target="https:\/\/example\.org\/article\?l=fr&amp;ref=1" TargetMode="External"/);
  assert.match(xml,/<w:t xml:space="preserve">source officielle<\/w:t>/);
});
test('Markdown export preserves external links and underline with explicit markup',()=>{
  const md=renderMarkdown('Mon livre',[{title:'Chapitre 1',content:document}]);
  assert.match(md,/### Sources/);
  assert.ok(md.includes('[<u>source officielle</u>](https://example.org/article?l=fr&ref=1)'));
  assert.ok(md.includes('** et contexte**'));
});
test('DOCX exporter rejects executable URL marks',()=>{
  const invalid={type:'doc',content:[{type:'paragraph',content:[
    {type:'text',text:'XSS',marks:[{type:'link',attrs:{href:'javascript:alert(1)'}}]}
  ]}]};
  assert.throws(()=>renderDocx('Titre',[{title:'Chapitre 1',content:invalid}]),/DOCUMENT_UNSAFE_LINK/);
});

test('v2 structured DOCX exports frozen part headings and linked chapter contents',()=>{
 const chapters=[{title:'Introduction',partTitle:'Partie I — Fondements',withinPart:true,content:document},
   {title:'Méthodologie',withinPart:true,content:document},
   {title:'Résultats',partTitle:'Partie II — Pratique',withinPart:true,content:document}];
 const zip=unzipSync(renderDocx('Mon livre structuré',chapters));
 const xml=strFromU8(zip['word/document.xml']);
 assert.match(xml,/Table des matières/);
 assert.match(xml,/Partie I — Fondements/);
 assert.match(xml,/Partie II — Pratique/);
 assert.match(xml,/w:hyperlink w:anchor="BS_Chapter_3"/);
 assert.match(xml,/w:bookmarkStart w:id="3" w:name="BS_Chapter_3"/);
 const md=renderMarkdown('Mon livre structuré',chapters);
 assert.match(md,/## Table des matières/);
 assert.match(md,/## Partie I — Fondements/);
 assert.match(md,/### Méthodologie/);
 assert.match(md,/- \*\*Partie I — Fondements\*\*\n  - Introduction\n  - Méthodologie\n- \*\*Partie II — Pratique\*\*/);
 assert.ok(md.indexOf('Partie I — Fondements')<md.indexOf('Partie II — Pratique'));
});

test('unassigned chapters keep a top-level Markdown heading in a mixed snapshot',()=>{
 const md=renderMarkdown('Essai',[{title:'Avant-propos',content:document},
   {title:'Chapitre structuré',partTitle:'Partie I',withinPart:true,content:document}]);
 assert.match(md,/\n\n## Avant-propos\n\n/);
 assert.match(md,/\n\n### Chapitre structuré\n\n/);
});

test('legacy flat Markdown export keeps its original chapter headings',()=>{
 const md=renderMarkdown('Livre ancien',[{title:'Chapitre A',content:document}]);
 assert.match(md,/## Chapitre A/);
 assert.ok(!md.includes('Table des matières'));
});

test('PDF reading export keeps a valid non-empty PDF with inline style and link',async()=>{
  const bytes=await renderReadingPdf('Mon livre',[{title:'Chapitre 1',content:document}]);
  assert.ok(bytes.byteLength>600);
  assert.equal(Buffer.from(bytes.subarray(0,5)).toString('ascii'),'%PDF-');
});

test('PDF with frozen part titles includes a visible contents page',async()=>{
 const data=await renderReadingPdf('Livre structuré',[
   {title:'Fondements',partTitle:'Partie I',content:document},
   {title:'Applications',partTitle:'Partie II',content:document}]);
 assert.equal(Buffer.from(data.subarray(0,5)).toString('ascii'),'%PDF-');
 assert.ok((Buffer.from(data).toString('latin1').match(/\/Type \/Page\b/g)||[]).length>=3,
   'contents plus two chapter pages are expected');
});

test('PDF supports 13 French chapters with typographic spaces and Greek Unicode',async()=>{
  const chapters=Array.from({length:13},(_,i)=>({
    title:'Chapitre '+(i+1)+' — L’intelligence et la santé',
    content:{type:'doc',content:[{type:'paragraph',content:[
      {type:'text',text:'Depuis l’enfance, j’aime l’informatique\u202f: «\u00a0médecine\u00a0» et α, β, π.'},
      {type:'text',text:' — analyse approfondie.',marks:[{type:'bold'}]}
    ]}]}
  }));
  const pdf=await renderReadingPdf('L’avenir de la santé — réflexion française',chapters).catch(error=>{
    throw new Error('13-chapter test uncovered unsupported '+String(error?.codepoints||'unknown'),{cause:error});
  });
  assert.equal(Buffer.from(pdf.subarray(0,5)).toString('ascii'),'%PDF-');
  assert.ok(pdf.byteLength>5000,'all chapters render into a non-trivial PDF');
  const pageCount=(Buffer.from(pdf).toString('latin1').match(/\/Type \/Page\b/g)||[]).length;
  assert.ok(pageCount>=13,'each chapter must begin on a new page');
});

test('PDF exports 13 chapters with the real snapshot Unicode character inventory, including arrows',async()=>{
 const unicodePoints=[233,8217,224,232,234,238,244,249,8212,226,8220,8221,231,192,251,339,8211,
   239,171,187,246,8230,8594,215,176,181,201,202,235,8216];
 // This is only a list of numeric code points: no text from the private manuscript.
 const inventory=unicodePoints.map(cp=>String.fromCodePoint(cp)).join(' ');
 const chapters=Array.from({length:13},(_,i)=>({
   title:'Chapitre '+(i+1)+' — Démonstration →',
   content:{type:'doc',content:[{type:'paragraph',content:[{type:'text',text:inventory+' → suite '+(i+1)}]}]}
 }));
 const result=await renderReadingPdf('Livre avec symboles →',chapters).catch(error=>{
   throw new Error('Missing font glyph '+String(error?.codepoints||'unknown'),{cause:error});
 });
 assert.equal(Buffer.from(result.subarray(0,5)).toString('ascii'),'%PDF-');
 assert.ok((Buffer.from(result).toString('latin1').match(/\/Type \/Page\b/g)||[]).length>=13);
});

test('Noto bundled symbol subset fontkit coverage of U+2192 is discoverable',async()=>{
 const {default:PDFDocument}=await import('pdfkit');
 const {registerUnicodeFonts}=await import('./pdf-unicode-fonts.ts');
 const doc=new PDFDocument({autoFirstPage:false});
 registerUnicodeFonts(doc);
 const faces=['noto-symbols-400','noto-math-400','noto-classic-symbols-400','latin-400'];
 const checked=Object.fromEntries(faces.map(name=>{
   doc.font(name);
   const face=doc._font?.font;
   return [name,{
     advertised:Boolean(face?.hasGlyphForCodePoint?.(0x2192)),
     glyphId:face?.glyphForCodePoint?.(0x2192)?.id??-1,
     characterSet:Boolean(face?.characterSet?.includes?.(0x2192))
   }];
 }));
 doc.destroy();
 assert.ok(Object.values(checked).some(v=>v.advertised),
   'Fontkit must find U+2192 in a bundled font subset: '+JSON.stringify(checked));
});

const tableCell=(text,attrs={},type='tableCell')=>({type,attrs,content:[{type:'paragraph',content:[{type:'text',text,marks:[{type:'bold'}]}]}]});
const tableDoc={type:'doc',content:[{type:'table',content:[
 {type:'tableRow',content:[tableCell('Tête & étude',{colspan:2},'tableHeader')]},
 {type:'tableRow',content:[tableCell('A < B',{rowspan:2}),tableCell('β')]},
 {type:'tableRow',content:[tableCell('Fin')]}
]}]};
test('table export keeps native Word grid, spans, all cell text and HTML Markdown structure',()=>{
 const chapters=[{title:'Tableaux',content:tableDoc}];
 const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);
 assert.match(xml,/<w:tbl>/);assert.match(xml,/<w:gridSpan w:val="2"\/>/);
 assert.match(xml,/<w:vMerge w:val="restart"\/>/);assert.match(xml,/<w:vMerge\/>/);
 for(const t of ['Tête &amp; étude','A &lt; B','β','Fin'])assert.ok(xml.includes(t));
 const md=renderMarkdown('Livre',chapters);
 assert.match(md,/<th colspan="2">/);assert.match(md,/<td rowspan="2">/);
 assert.ok(md.includes('<strong>A &lt; B</strong>'));assert.ok(md.includes('Fin'));
});
test('PDF table grid with merged cells and Unicode exports, oversized connected groups fail explicitly',async()=>{
 const bytes=await renderReadingPdf('Livre',[{title:'Tableaux',content:tableDoc}]);
 assert.equal(Buffer.from(bytes.subarray(0,5)).toString('ascii'),'%PDF-');
 const long={type:'doc',content:[{type:'table',content:[{type:'tableRow',content:[tableCell('Texte '.repeat(5000))]}]}]};
 await assert.rejects(()=>renderReadingPdf('Livre',[{title:'Limite',content:long}]),/EXPORT_TABLE_LAYOUT_UNSUPPORTED/);
});
test('PDF paginates a long table without requiring a whole table on one page',async()=>{
 const content={type:'doc',content:[{type:'table',content:Array.from({length:70},(_,i)=>({type:'tableRow',content:[tableCell('Ligne '+i),tableCell('Valeur '+i)]}))}]};
 const bytes=await renderReadingPdf('Livre',[{title:'Tableaux',content}]);
 assert.ok((Buffer.from(bytes).toString('latin1').match(/\/Type \/Page\b/g)||[]).length>=3);
});

test('paragraph layout survives native DOCX properties and safe Markdown HTML',()=>{
 const content={type:'doc',content:[{type:'paragraph',attrs:{textAlign:'justify',firstLineIndent:24,lineSpacing:1.5},content:[{type:'text',text:'A & B',marks:[{type:'bold'}]}]}]};
 const chapters=[{title:'Mise en forme',content}];
 const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);
 assert.match(xml,/<w:spacing w:line="360" w:lineRule="auto"\/>/);
 assert.match(xml,/<w:ind w:firstLine="480"\/>/);
 assert.match(xml,/<w:jc w:val="both"\/>/);
 assert.ok(renderMarkdown('Livre',chapters).includes('<p style="text-align:justify;text-indent:24pt;line-height:1.5"><strong>A &amp; B</strong></p>'));
});
test('PDF supports formatted paragraphs with rich Unicode runs',async()=>{
 const content={type:'doc',content:[{type:'paragraph',attrs:{textAlign:'center',firstLineIndent:12,lineSpacing:2},content:[{type:'text',text:'Éditorial '},{type:'text',text:'α et β',marks:[{type:'bold'}]}]}]};
 const pdf=await renderReadingPdf('Livre',[{title:'Mise en forme',content}]);
 assert.equal(Buffer.from(pdf.subarray(0,5)).toString('ascii'),'%PDF-');
});

const scienceMarks=[{type:'editorialColor',attrs:{color:'blue'}},{type:'editorialHighlight',attrs:{color:'yellow'}},{type:'subscript'},{type:'bold'}];
const scienceText={type:'text',text:'2',marks:scienceMarks};
const scienceDoc={type:'doc',content:[{type:'paragraph',attrs:{textAlign:'center'},content:[{type:'text',text:'CO'},scienceText,{type:'text',text:' α ≤ β '},{type:'text',text:'3',marks:[{type:'superscript'}]}]},{type:'table',content:[{type:'tableRow',content:[{type:'tableCell',content:[{type:'paragraph',content:[scienceText]}]}]}]}]};
test('scientific marks retain native OOXML and escaped HTML including table cells',()=>{
 const chapters=[{title:'Science',content:scienceDoc}];
 const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);
 assert.match(xml,/<w:color w:val="174C91"\/>/);assert.match(xml,/w:fill="FFF1A6"/);
 assert.equal((xml.match(/<w:vertAlign w:val="subscript"\/>/g)||[]).length,2);
 assert.match(xml,/<w:vertAlign w:val="superscript"\/>/);
 const md=renderMarkdown('Livre',chapters);
 assert.match(md,/<span style="color:#174C91;background-color:#FFF1A6"><sub><strong>2<\/strong><\/sub><\/span>/);
 assert.ok(md.includes('<sup>3</sup>'));
});
test('PDF scientific runs and cell marks render with Unicode and pagination',async()=>{
 const pdf=await renderReadingPdf('Livre',[{title:'Science',content:scienceDoc}]);
 assert.equal(Buffer.from(pdf.subarray(0,5)).toString('ascii'),'%PDF-');
 const multi={type:'doc',content:[{type:'paragraph',attrs:{textAlign:'justify'},content:[{type:'text',text:'α β ≤ μ × '.repeat(300),marks:scienceMarks.slice(0,2)}]}]};
 const output=await renderReadingPdf('Livre',[{title:'Science',content:multi}]);
 assert.ok(Buffer.from(output).length>1000);
});

test('every offered scientific symbol is supported by a real embedded font in all text styles',async()=>{
 const {default:PDFDocument}=await import('pdfkit');
 const {registerUnicodeFonts,unicodeRuns}=await import('./pdf-unicode-fonts.ts');
 const {SCIENTIFIC_SYMBOLS}=await import('@bookstudio/domain');
 const doc=new PDFDocument({autoFirstPage:false});
 try{
  registerUnicodeFonts(doc);
  for(const style of ['regular','bold','italic','boldItalic'])for(const symbol of SCIENTIFIC_SYMBOLS){
   const runs=unicodeRuns(doc,symbol,style,new Map());
   assert.equal(runs.map(r=>r.text).join(''),symbol);
  }
 }finally{doc.destroy();}
 const content={type:'doc',content:[{type:'paragraph',content:[{type:'text',text:SCIENTIFIC_SYMBOLS.join(' '),marks:[{type:'editorialColor',attrs:{color:'blue'}}]}]}]};
 const pdf=await renderReadingPdf('Symboles',[{title:'Palette complète',content}]);
 assert.equal(Buffer.from(pdf.subarray(0,5)).toString('ascii'),'%PDF-');
});

const annotated={type:'doc',content:[{type:'paragraph',attrs:{textAlign:'center'},content:[{type:'text',text:'Alpha'},{type:'editorialNote',attrs:{kind:'citation',body:'Auteur & titre <édition>'}},{type:'text',text:' suite.'},{type:'editorialNote',attrs:{kind:'note',body:'Détail explicatif'}}]}]};
test('native DOCX footnotes and chapter notes keep numbering across copied chapters',()=>{
 const chapters=[{title:'A',content:annotated},{title:'B',content:annotated}];
 const zip=unzipSync(renderDocx('Livre',chapters));
 const main=strFromU8(zip['word/document.xml']),notes=strFromU8(zip['word/footnotes.xml']);
 assert.deepEqual([...main.matchAll(/w:footnoteReference w:id="(\d+)"/g)].map(m=>m[1]),['1','2','3','4']);
 assert.match(notes,/<w:footnote w:id="4">/);
 assert.ok(notes.includes('Auteur &amp; titre &lt;édition&gt;'));
 assert.match(strFromU8(zip['[Content_Types].xml']),/PartName="\/word\/footnotes.xml"/);
 assert.match(strFromU8(zip['word/_rels/document.xml.rels']),/relationships\/footnotes/);
 assert.ok(!unzipSync(renderDocx('Ancien',[{title:'A',content:document}]))['word/footnotes.xml']);
 const md=renderMarkdown('Livre',chapters);
 assert.ok(md.includes('<sup>[4]</sup>')&&md.includes('<p>[3] Auteur &amp; titre &lt;édition&gt;</p>'));
 assert.ok(!JSON.stringify(annotated).includes('noteNumber'));
});
test('PDF with chapter notes and inline references renders without losing unsupported glyph checks',async()=>{
 const pdf=await renderReadingPdf('Livre',[{title:'Notes',content:annotated}]);
 assert.equal(Buffer.from(pdf.subarray(0,5)).toString('ascii'),'%PDF-');
 const bad=structuredClone(annotated);bad.content[0].content[1].attrs.body='\u{10FFFF}';
 await assert.rejects(()=>renderReadingPdf('Livre',[{title:'Notes',content:bad}]),/EXPORT_UNSUPPORTED_GLYPHS/);
});

test('structured notes retain all inline references in Word, Markdown and reading PDF',async()=>{
 const n=(body)=>({type:'editorialNote',attrs:{kind:'note',body}});
 const p=(text)=>({type:'paragraph',content:[{type:'text',text},n(text+' note')]});
 const content={type:'doc',content:[
  {type:'heading',attrs:{level:2},content:[{type:'text',text:'Titre'},n('Titre note')]},
  {type:'blockquote',content:[p('Citation')]},
  {type:'orderedList',content:[{type:'listItem',content:[p('Liste')]}]},
  {type:'table',content:[{type:'tableRow',content:[{type:'tableHeader',content:[p('Entête')]},{type:'tableCell',content:[p('Cellule')]}]}]}
 ]};
 const chapters=[{title:'A',content}];
 const before=JSON.stringify(content),zip=unzipSync(renderDocx('Livre',chapters));
 const xml=strFromU8(zip['word/document.xml']),notes=strFromU8(zip['word/footnotes.xml']);
 assert.deepEqual([...xml.matchAll(/w:footnoteReference w:id="(\d+)"/g)].map(m=>m[1]),['1','2','3','4','5']);
 assert.match(xml,/<w:tbl>[\s\S]*w:footnoteReference w:id="4"[\s\S]*w:footnoteReference w:id="5"[\s\S]*<\/w:tbl>/);
 for(const label of ['Titre','Citation','Liste','Entête','Cellule'])assert.ok(notes.includes(label+' note'));
 const md=renderMarkdown('Livre',chapters);
 for(let i=1;i<=5;i++)assert.ok(md.includes('<sup>['+i+']</sup>'));
 assert.ok(md.includes('<th><p>Entête<sup>[4]</sup></p></th>'));
 assert.ok(md.includes('<td><p>Cellule<sup>[5]</sup></p></td>'));
 const pdf=await renderReadingPdf('Livre',chapters);assert.equal(Buffer.from(pdf.subarray(0,5)).toString('ascii'),'%PDF-');
 assert.equal(JSON.stringify(content),before);
});

test('explicit font size survives DOCX, Markdown and multi-page PDF without mutating the document',async()=>{
 const mark=pt=>({type:'editorialFontSize',attrs:{pt}});
 const content={type:'doc',content:[{type:'paragraph',content:[
  {type:'text',text:'Normal '},{type:'text',text:'Écrit & <texte>',marks:[mark(24),{type:'bold'}]},
  {type:'text',text:' α β '.repeat(300),marks:[mark(36)]}
 ]}]};
 const chapters=[{title:'Taille',content}],before=JSON.stringify(content);
 const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);
 assert.match(xml,/<w:sz w:val="48"\/><w:szCs w:val="48"\/>/);
 assert.match(xml,/<w:sz w:val="72"\/><w:szCs w:val="72"\/>/);
 const md=renderMarkdown('Livre',chapters);
 assert.ok(md.includes('font-size:24pt')&&md.includes('Écrit &amp; &lt;texte&gt;')&&md.includes('font-size:36pt'));
 const pdf=Buffer.from(await renderReadingPdf('Livre',chapters));
 assert.equal(pdf.subarray(0,5).toString('ascii'),'%PDF-');
 const {inflateSync}=await import('node:zlib');
 const src=pdf.toString('latin1'),streams=[];
 for(const m of src.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)){
  try{streams.push(inflateSync(Buffer.from(m[1],'latin1')).toString('latin1'));}catch{}
 }
 const ops=streams.join('\n');
 assert.match(ops,/\/F\d+ 24 Tf/);assert.match(ops,/\/F\d+ 36 Tf/);
 assert.ok((src.match(/\/Type \/Page\b/g)||[]).length>1);
 assert.equal(JSON.stringify(content),before);
});

test('page break is native in Word, explicit in Markdown and counted by PDF renderer',async()=>{
 const content={type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Alpha'}]},{type:'pageBreak'},{type:'paragraph',content:[{type:'text',text:'Beta'}]}]};
 const chapters=[{title:'Chapitre',content}];const before=JSON.stringify(content);
 const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);
 assert.match(xml,/<w:br w:type="page"\/>/);
 assert.ok(renderMarkdown('Livre',chapters).includes('break-after:page'));
 let count=0;const bytes=await renderReadingPdf('Livre',chapters,{chapterPreview:true,onPageCount:n=>count=n});
 assert.equal(count,2);assert.equal((Buffer.from(bytes).toString('latin1').match(/\/Type \/Page\b/g)||[]).length,count);
 assert.equal(JSON.stringify(content),before);
});

test('font family projects to native Word runs, Markdown and embedded PDF fonts',async()=>{const content={type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'Plex',marks:[{type:'editorialFontFamily',attrs:{family:'plex'}}]},{type:'text',text:' Noto',marks:[{type:'editorialFontFamily',attrs:{family:'noto'}},{type:'bold'},{type:'editorialFontSize',attrs:{pt:22}}]}]}]};const chapters=[{title:'Polices',content}],before=JSON.stringify(content);const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);assert.match(xml,/w:ascii="IBM Plex Sans"/);assert.match(xml,/w:ascii="Noto Sans"/);assert.match(xml,/w:sz w:val="44"/);const md=renderMarkdown('Livre',chapters);assert.ok(md.includes('font-family:IBM Plex Sans')&&md.includes('font-family:Noto Sans'));const pdf=Buffer.from(await renderReadingPdf('Livre',chapters)).toString('latin1');assert.match(pdf,/IBM[Pp]lex[Ss]ans/);assert.match(pdf,/NotoSans-Bold/);assert.equal(JSON.stringify(content),before);});

test('table line geometry expands for large mixed scripts and rejects oversized row groups',async()=>{const {tableLineMetrics}=await import('./pdf-export.ts');const small=tableLineMetrics([{size:9,shift:0}]),big=tableLineMetrics([{size:36,shift:0},{size:27,shift:-9},{size:27,shift:8.64}]);assert.ok(big.height>small.height);for(const f of [{size:36,shift:0},{size:27,shift:-9},{size:27,shift:8.64}]){const top=big.offset+f.shift+(big.baseline-f.size)*.8;assert.ok(top>=0);assert.ok(top+f.size*1.5<=big.height);}const p=text=>({type:'paragraph',content:[{type:'text',text,marks:[{type:'editorialFontSize',attrs:{pt:36}},{type:'editorialFontFamily',attrs:{family:'noto'}}]}]});const content={type:'doc',content:[{type:'table',content:[{type:'tableRow',content:[{type:'tableHeader',content:[p('Alpha')]},{type:'tableHeader',content:[p('Beta')]}]},{type:'tableRow',content:[{type:'tableCell',content:[p('Gamma')]},{type:'tableCell',content:[p('Delta')]}]}]}]};const chapters=[{title:'Table',content}],before=JSON.stringify(content);const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);assert.match(xml,/<w:tbl>[\s\S]*w:ascii="Noto Sans"[\s\S]*w:sz w:val="72"/);assert.ok(renderMarkdown('Livre',chapters).includes('font-size:36pt;font-family:Noto Sans'));const pdf=Buffer.from(await renderReadingPdf('Livre',chapters)).toString('latin1');assert.match(pdf,/NotoSans/);assert.equal(JSON.stringify(content),before);const overflow=structuredClone(content);overflow.content[0].content[0].content[0].content=[p('Alpha '.repeat(600))];await assert.rejects(()=>renderReadingPdf('Livre',[{title:'Overflow',content:overflow}]),/EXPORT_TABLE_LAYOUT_UNSUPPORTED/);});

test('table pagination plan repeats only a complete first header and keeps rowspan groups together',async()=>{
 const {tablePaginationPlan}=await import('./pdf-export.ts');
 const anchors=[{row:0,rowSpan:1,header:true},{row:1,rowSpan:2,header:false},{row:2,rowSpan:1,header:false},{row:3,rowSpan:1,header:false},{row:4,rowSpan:1,header:false}];
 assert.deepEqual(tablePaginationPlan([20,30,30,35,25],anchors,100,40),[
  {start:0,end:3,newPage:true,repeatHeader:false},
  {start:3,end:4,newPage:true,repeatHeader:true},
  {start:4,end:5,newPage:false,repeatHeader:false}
 ]);
 const mixed=[...anchors,{row:0,rowSpan:1,header:false}];
 assert.deepEqual(tablePaginationPlan([20,30,30,35,25],mixed,100,40),[
  {start:0,end:1,newPage:false,repeatHeader:false},
  {start:1,end:3,newPage:true,repeatHeader:false},
  {start:3,end:4,newPage:false,repeatHeader:false},
  {start:4,end:5,newPage:true,repeatHeader:false}
 ]);
 const spanning=[{row:0,rowSpan:2,header:true},{row:1,rowSpan:1,header:false},{row:2,rowSpan:1,header:false}];
 assert.deepEqual(tablePaginationPlan([40,30,40],spanning,100,50),[
  {start:0,end:2,newPage:true,repeatHeader:false},{start:2,end:3,newPage:true,repeatHeader:false}
 ]);
 assert.throws(()=>tablePaginationPlan([20,81],anchors.slice(0,1).concat({row:1,rowSpan:1,header:false}),100,100),/EXPORT_TABLE_LAYOUT_UNSUPPORTED/);
 assert.throws(()=>tablePaginationPlan([20,30,81],[{row:0,rowSpan:1,header:true},{row:1,rowSpan:1,header:false},{row:2,rowSpan:1,header:false}],100,100),/EXPORT_TABLE_LAYOUT_UNSUPPORTED/);
 assert.deepEqual(tablePaginationPlan([100],[{row:0,rowSpan:1,header:true}],100,100),[{start:0,end:1,newPage:false,repeatHeader:false}]);
});
test('real PDF renders repeated header on each continuation page without duplicating body rows or authored notes',async()=>{
 const {default:PDFDocument}=await import('pdfkit');
 const header=tableCell('HeaderUnique',{},'tableHeader');
 header.content[0].content.push({type:'editorialNote',attrs:{kind:'note',body:'UniqueAnnotation'}});
 const rows=[{type:'tableRow',content:[header]},...Array.from({length:70},(_,i)=>({type:'tableRow',content:[tableCell('Row'+String(i).padStart(3,'0'))]}))];
 const content={type:'doc',content:[{type:'table',content:rows}]},before=JSON.stringify(content),chapters=[{title:'Table',content}];
 const original=PDFDocument.prototype.text,calls=[];
 PDFDocument.prototype.text=function(value,...args){calls.push({value:String(value),page:this.page});return original.call(this,value,...args);};
 try{
  const pdf=await renderReadingPdf('Livre',chapters,{chapterPreview:true});
  assert.equal(Buffer.from(pdf.subarray(0,5)).toString('ascii'),'%PDF-');
 }finally{PDFDocument.prototype.text=original;}
 const headers=calls.filter(c=>c.value==='HeaderUnique'),body=calls.filter(c=>/^Row\d{3}$/.test(c.value));
 assert.equal(body.length,70);assert.deepEqual(body.map(c=>c.value),Array.from({length:70},(_,i)=>'Row'+String(i).padStart(3,'0')));
 assert.ok(headers.length>=3);
 assert.equal(new Set(headers.map(c=>c.page)).size,headers.length);
 for(const page of new Set(body.map(c=>c.page)))assert.ok(headers.some(c=>c.page===page));
 assert.equal(calls.filter(c=>c.value.includes('UniqueAnnotation')).length,1);
 const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);
 assert.equal((xml.match(/HeaderUnique/g)||[]).length,1);assert.match(xml,/<w:tblHeader\/>/);
 const md=renderMarkdown('Livre',chapters);assert.equal((md.match(/HeaderUnique/g)||[]).length,1);
 assert.equal(JSON.stringify(content),before);
});

test('named academic paragraphs export as native styles, bounded HTML and PDF without mutating prose',async()=>{
 const p=(role,text)=>({type:'paragraph',attrs:{editorialStyle:role,textAlign:'center'},content:[{type:'text',text,marks:[{type:'bold'}]}]});
 const content={type:'doc',content:[p('abstract','Résumé & <texte>'),p('caption','Légende'),{type:'paragraph',content:[{type:'text',text:'Normal'}]}]};
 const chapters=[{title:'Styles',content}],before=JSON.stringify(content),zip=unzipSync(renderDocx('Livre',chapters));
 const xml=strFromU8(zip['word/document.xml']),styles=strFromU8(zip['word/styles.xml']);
 assert.match(xml,/<w:pStyle w:val="BookStudioAbstract"\/>/);assert.match(xml,/<w:pStyle w:val="BookStudioCaption"\/>/);
 assert.match(xml,/Résumé &amp; &lt;texte&gt;/);assert.match(xml,/<w:jc w:val="center"\/>/);
 assert.match(styles,/w:styleId="BookStudioAbstract"/);assert.match(styles,/w:styleId="BookStudioCaption"/);
 const md=renderMarkdown('Livre',chapters);assert.ok(md.includes('data-editorial-paragraph-style="abstract"')&&md.includes('font-size:10.5pt')&&md.includes('Résumé &amp; &lt;texte&gt;')&&md.includes('data-editorial-paragraph-style="caption"'));
 const {default:PDFDocument}=await import('pdfkit');const original=PDFDocument.prototype.fontSize,sizes=[];
 PDFDocument.prototype.fontSize=function(v){sizes.push(v);return original.call(this,v);};
 try{const bytes=await renderReadingPdf('Livre',chapters);assert.equal(Buffer.from(bytes.subarray(0,5)).toString('ascii'),'%PDF-');}finally{PDFDocument.prototype.fontSize=original;}
 assert.ok(sizes.includes(10.5)&&sizes.includes(10)&&sizes.includes(11.5));
 assert.equal(JSON.stringify(content),before);
});

test('numbered table captions project to all exports and reset per chapter without altering notes',async()=>{
 const caption=text=>({type:'paragraph',attrs:{editorialStyle:'tableCaption'},content:[{type:'text',text},{type:'editorialNote',attrs:{kind:'note',body:'CaptionAnnotation'}}]});
 const t={type:'table',content:[{type:'tableRow',content:[tableCell('Data')]}]};
 const content={type:'doc',content:[t,t,caption('Description'),caption('Orphan')]},before=JSON.stringify(content);
 const chapters=[{title:'First',content},{title:'Second',content:{type:'doc',content:[t,caption('SecondDescription')]}}];
 const zip=unzipSync(renderDocx('Livre',chapters)),xml=strFromU8(zip['word/document.xml']);
 assert.match(xml,/w:val="BookStudioTableCaption"/);
 assert.equal((xml.match(/2 — Description/g)||[]).length,1);assert.equal((xml.match(/1 — SecondDescription/g)||[]).length,1);
 assert.ok(xml.includes('Liste des tableaux'));
 assert.equal((xml.match(/w:footnoteReference /g)||[]).length,3);
 const md=renderMarkdown('Livre',chapters);assert.ok(md.includes('2 — Description')&&md.includes('1 — SecondDescription'));
 assert.equal((md.match(/2 — Description/g)||[]).length,2);assert.equal((md.match(/CaptionAnnotation/g)||[]).length,3);
 const {default:PDFDocument}=await import('pdfkit');const original=PDFDocument.prototype.text,calls=[];
 PDFDocument.prototype.text=function(value,...args){calls.push(String(value));return original.call(this,value,...args);};
 try{const bytes=await renderReadingPdf('Livre',chapters);assert.equal(Buffer.from(bytes.subarray(0,5)).toString('ascii'),'%PDF-');}finally{PDFDocument.prototype.text=original;}
 assert.ok(calls.join('').includes('2 — Description')&&calls.join('').includes('1 — SecondDescription'));
 assert.equal(JSON.stringify(content),before);
});

test('table index is grouped by chapter, escaped, omits orphans and is absent from chapter preview',async()=>{
 const caption=text=>({type:'paragraph',attrs:{editorialStyle:'tableCaption'},content:text?[{type:'text',text}]:[]});
 const t={type:'table',content:[{type:'tableRow',content:[tableCell('Data')]}]};
 const content={type:'doc',content:[caption('OrphanUnique'),t,caption(''),t,caption('Index & <test>')]},before=JSON.stringify(content);
 const chapters=[{title:'Same & <chapter>',content},{title:'Same & <chapter>',content:{type:'doc',content:[t,caption('SecondIndex')]}}];
 const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);
 assert.ok(xml.includes('Liste des tableaux')&&xml.includes('Chapitre 1 — Same &amp; &lt;chapter&gt;')&&xml.includes('Chapitre 2 — Same &amp; &lt;chapter&gt;'));
 assert.ok(xml.includes('2 — Index &amp; &lt;test&gt;'));assert.equal((xml.match(/OrphanUnique/g)||[]).length,1);
 const md=renderMarkdown('Livre',chapters);assert.ok(md.includes('## Liste des tableaux')&&md.includes('<p>2 — Index &amp; &lt;test&gt;</p>'));
 assert.equal((md.match(/OrphanUnique/g)||[]).length,1);
 const {default:PDFDocument}=await import('pdfkit');const original=PDFDocument.prototype.text,calls=[];
 PDFDocument.prototype.text=function(value,...args){calls.push(String(value));return original.call(this,value,...args);};
 try{await renderReadingPdf('Livre',chapters);assert.ok(calls.join('').includes('LISTE DES TABLEAUX'));calls.length=0;await renderReadingPdf('Livre',[chapters[0]],{chapterPreview:true});assert.ok(!calls.join('').includes('LISTE DES TABLEAUX'));}finally{PDFDocument.prototype.text=original;}
 assert.equal(JSON.stringify(content),before);
 const noIndex=[{title:'Empty',content:{type:'doc',content:[t,caption('')]}}];assert.ok(!renderMarkdown('Livre',noIndex).includes('Liste des tableaux'));
});

test('linear equations export numbered, centered by default, with marks and no source mutation',async()=>{
 const eq=(text,attrs={})=>({type:'paragraph',attrs:{editorialStyle:'equation',...attrs},content:[{type:'text',text}]});
 const content={type:'doc',content:[eq('α + β = 2'),eq(' '),eq('x ≤ y',{textAlign:'right'})]};
 content.content[0].content.push({type:'text',text:'n',marks:[{type:'superscript'}]},{type:'editorialNote',attrs:{kind:'note',body:'Equation annotation'}});
 const chapters=[{title:'Science',content},{title:'Next',content:{type:'doc',content:[eq('z = 1')]}}],before=JSON.stringify(chapters);
 const zip=unzipSync(renderDocx('Livre',chapters)),xml=strFromU8(zip['word/document.xml']),styles=strFromU8(zip['word/styles.xml']);
 assert.match(xml,/<w:pStyle w:val="BookStudioEquation"\/><w:jc w:val="center"\/>/);
 assert.match(xml,/<w:pStyle w:val="BookStudioEquation"\/><w:jc w:val="right"\/>/);
 assert.match(styles,/w:styleId="BookStudioEquation"/);assert.match(xml,/w:vertAlign w:val="superscript"/);
 assert.equal((xml.match(/> \(1\)<\/w:t>/g)||[]).length,2);assert.equal((xml.match(/> \(2\)<\/w:t>/g)||[]).length,1);
 assert.equal((xml.match(/w:footnoteReference /g)||[]).length,1);
 const md=renderMarkdown('Livre',chapters);
 assert.ok(md.includes('data-editorial-paragraph-style="equation"')&&md.includes('text-align:center')&&md.includes('text-align:right')&&md.includes('z = 1 (1)')&&md.includes('x ≤ y (2)'));
 const {default:PDFDocument}=await import('pdfkit');const original=PDFDocument.prototype.text,calls=[];
 PDFDocument.prototype.text=function(value,...args){calls.push(String(value));return original.call(this,value,...args);};
 try{const bytes=await renderReadingPdf('Livre',chapters);assert.equal(Buffer.from(bytes.subarray(0,5)).toString('ascii'),'%PDF-');}finally{PDFDocument.prototype.text=original;}
 assert.ok(calls.join('').includes('z = 1 (1)')&&calls.join('').includes('x ≤ y (2)'));
 assert.equal(JSON.stringify(chapters),before);
});

test('reading PDF preflight reports actual generated pages and bytes without mutating chapter',async()=>{
 const chapters=[{title:'Introduction',content:document},{title:'Conclusion',content:document}],before=JSON.stringify(chapters);
 let pages=0;const pdf=await renderReadingPdf('Mon livre',chapters,{onPageCount:n=>pages=n});
 const report=await checkReadingPdf('Mon livre',chapters);
 assert.deepEqual(Object.keys(report).sort(),['byteLength','pageCount','scope']);
 assert.equal(report.scope,'reading-pdf');assert.equal(report.pageCount,pages);
 assert.equal(report.pageCount,(Buffer.from(pdf).toString('latin1').match(/\/Type \/Page\b/g)||[]).length);
 assert.ok(report.byteLength>5);assert.equal(JSON.stringify(chapters),before);
});
test('reading PDF preflight propagates real glyph and table blockers and has separate limits',async()=>{
 const bad={type:'doc',content:[{type:'paragraph',content:[{type:'text',text:'\u{10FFFF}'}]}]};
 await assert.rejects(()=>checkReadingPdf('Livre',[{title:'Test',content:bad}]),error=>error.message==='EXPORT_UNSUPPORTED_GLYPHS'&&error.codepoints==='U+10FFFF'&&error.chapterNumber===1);
 const tall={type:'doc',content:[{type:'table',content:[{type:'tableRow',content:[{type:'tableCell',content:[{type:'paragraph',content:[{type:'text',text:'Alpha '.repeat(600),marks:[{type:'editorialFontSize',attrs:{pt:36}}]}]}]}]}]}]};
 await assert.rejects(()=>checkReadingPdf('Livre',[{title:'Table',content:tall}]),/EXPORT_TABLE_LAYOUT_UNSUPPORTED/);
 assert.doesNotThrow(()=>assertPdfPreflightBudget(100,1024*1024,4*1024*1024));
 for(const args of [[101,0,0],[1,1024*1024+1,0],[1,0,4*1024*1024+1]])assert.throws(()=>assertPdfPreflightBudget(...args),/PDF_PREFLIGHT_LIMIT/);
});

test('reading exports preserve a continued flat list start',async()=>{
 const item=text=>({type:'listItem',content:[{type:'paragraph',content:[{type:'text',text}]}]});
 const doc={type:'doc',content:[{type:'orderedList',attrs:{start:7},content:[item('Alpha'),item('Beta')]}]};
 const chapters=[{title:'Chapitre',content:doc}];
 const xml=strFromU8(unzipSync(renderDocx('Livre',chapters))['word/document.xml']);
 const zip=unzipSync(renderDocx('Livre',chapters));
 assert.match(strFromU8(zip['word/numbering.xml']),/<w:start w:val="7"\/>/);
 assert.equal((xml.match(/<w:numPr>/g)||[]).length,2);
 assert.doesNotMatch(xml,/>7\. <\/w:t>/);
 const md=renderMarkdown('Livre',chapters);
 assert.match(md,/7\. Alpha/);assert.match(md,/8\. Beta/);
 const bytes=await renderReadingPdf('Livre',chapters);assert.equal(Buffer.from(bytes.subarray(0,5)).toString('ascii'),'%PDF-');
});

test('native DOCX exports preserve independent lists, nested levels, marks and continuation paragraphs',async()=>{
 const p=(text,marks)=>({type:'paragraph',content:[{type:'text',text,...(marks?{marks}:{})}]});
 const li=(...content)=>({type:'listItem',content});
 const content={type:'doc',content:[
  {type:'orderedList',attrs:{start:7},content:[li(p('Parent alpha',[{type:'bold'}]),{type:'bulletList',content:[li(p('Nested beta')),li(p('Nested gamma'))]},p('Continuation delta')),li(p('Parent epsilon'))]},
  p('Gap'),
  {type:'orderedList',attrs:{start:7},content:[li(p('Independent zeta'))]}
 ]};
 const chapters=[{title:'Chapitre',content}],before=JSON.stringify(content);
 const zip=unzipSync(renderDocx('Livre',chapters)),xml=strFromU8(zip['word/document.xml']),numbering=strFromU8(zip['word/numbering.xml']);
 assert.equal((xml.match(/<w:numPr>/g)||[]).length,5);
 assert.equal((numbering.match(/<w:num w:numId=/g)||[]).length,3);
 assert.match(numbering,/<w:start w:val="7"\/>/);
 assert.match(numbering,/<w:numFmt w:val="bullet"\/>/);
 assert.match(xml,/<w:ilvl w:val="1"\/><w:numId w:val="2"\/>/);
 assert.match(xml,/<w:ilvl w:val="0"\/><w:numId w:val="3"\/>/);
 assert.match(xml,/<w:b\/>/);
 assert.ok(strFromU8(zip['[Content_Types].xml']).includes('/word/numbering.xml'));
 assert.ok(strFromU8(zip['word/_rels/document.xml.rels']).includes('Target="numbering.xml"'));
 for(const text of ['Parent alpha','Nested beta','Nested gamma','Continuation delta','Parent epsilon','Independent zeta'])assert.equal(xml.split(text).length,2);
 const md=renderMarkdown('Livre',chapters);
 assert.ok(md.includes('7. **Parent alpha**\n   - Nested beta\n   - Nested gamma\n   Continuation delta\n8. Parent epsilon'));
 const {default:PDFDocument}=await import('pdfkit');const original=PDFDocument.prototype.text,calls=[];
 PDFDocument.prototype.text=function(value,...args){calls.push(String(value));return original.call(this,value,...args);};
 try{await renderReadingPdf('Livre',chapters);}finally{PDFDocument.prototype.text=original;}
 const text=calls.join('');for(const phrase of ['7. Parent alpha','• Nested beta','• Nested gamma','Continuation delta','8. Parent epsilon','7. Independent zeta'])assert.ok(text.includes(phrase),phrase);
 assert.equal(JSON.stringify(content),before);
});
test('DOCX without lists does not include numbering metadata',()=>{
 const zip=unzipSync(renderDocx('Livre',[{title:'Chapitre',content:document}]));
 assert.equal(zip['word/numbering.xml'],undefined);
});
