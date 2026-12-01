import {existsSync} from 'node:fs';
import {join} from 'node:path';
import type PDFKit from 'pdfkit';
import type {EditorialFontFamily} from '@bookstudio/domain';

/** Resolve the installed font files as data, not as importable JS modules.
 * Next/Turbopack cannot bundle .woff as a server module. Vercel includes these
 * files via outputFileTracingIncludes in next.config.ts.
 */
function locateFont(packageName:string|null,fileName:string):string{
  const roots=[process.cwd(),join(process.cwd(),'apps/web'),join(process.cwd(),'../../apps/web')];
  for(const root of roots){
    const candidate=packageName===null?join(root,'assets','fonts',fileName):join(root,'node_modules','@fontsource',packageName,'files',fileName);
    if(existsSync(candidate))return candidate;
  }
  throw new Error('EXPORT_FONT_UNAVAILABLE');
}

/** Bundled OFL IBM Plex Sans font files: no runtime network font fetching. */
const fontFiles={
  'noto-full-math-400':{pkg:null,file:'NotoSansMath-Regular.ttf'},
  'latin-400':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-latin-400-normal.woff'},
  'latin-700':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-latin-700-normal.woff'},
  'latin-400i':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-latin-400-italic.woff'},
  'latin-700i':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-latin-700-italic.woff'},
  'latin-ext-400':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-latin-ext-400-normal.woff'},
  'latin-ext-700':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-latin-ext-700-normal.woff'},
  'greek-400':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-greek-400-normal.woff'},
  'cyrillic-400':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-cyrillic-400-normal.woff'},
  'cyrillic-ext-400':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-cyrillic-ext-400-normal.woff'},
  'vietnamese-400':{pkg:'ibm-plex-sans',file:'ibm-plex-sans-vietnamese-400-normal.woff'},
  'noto-latin-700':{pkg:'noto-sans',file:'noto-sans-latin-700-normal.woff'},
  'noto-latin-400i':{pkg:'noto-sans',file:'noto-sans-latin-400-italic.woff'},
  'noto-latin-700i':{pkg:'noto-sans',file:'noto-sans-latin-700-italic.woff'},
  'noto-latin-400':{pkg:'noto-sans',file:'noto-sans-latin-400-normal.woff'},
  'noto-latin-ext-400':{pkg:'noto-sans',file:'noto-sans-latin-ext-400-normal.woff'},
  'noto-symbols-400':{pkg:'noto-sans-symbols-2',file:'noto-sans-symbols-2-symbols-400-normal.woff'},
  'noto-math-400':{pkg:'noto-sans-symbols-2',file:'noto-sans-symbols-2-math-400-normal.woff'},
  'noto-classic-symbols-400':{pkg:'noto-sans-symbols',file:'noto-sans-symbols-symbols-400-normal.woff'}
} as const;
type FontName=keyof typeof fontFiles;
export type FontStyle='regular'|'bold'|'italic'|'boldItalic';
export type UnicodeRun={font:FontName;text:string};

const fallbacks:Record<FontStyle,FontName[]>={
  regular:['latin-400','latin-ext-400','greek-400','cyrillic-400','cyrillic-ext-400','vietnamese-400','noto-latin-400','noto-latin-ext-400','noto-symbols-400','noto-math-400','noto-classic-symbols-400','noto-full-math-400'],
  bold:['latin-700','latin-ext-700','latin-ext-400','greek-400','cyrillic-400','cyrillic-ext-400','vietnamese-400','noto-latin-400','noto-latin-ext-400','noto-symbols-400','noto-math-400','noto-classic-symbols-400','noto-full-math-400'],
  italic:['latin-400i','latin-400','latin-ext-400','greek-400','cyrillic-400','cyrillic-ext-400','vietnamese-400','noto-latin-400','noto-latin-ext-400','noto-symbols-400','noto-math-400','noto-classic-symbols-400','noto-full-math-400'],
  boldItalic:['latin-700i','latin-400i','latin-700','latin-ext-700','latin-ext-400','greek-400','cyrillic-400','cyrillic-ext-400','vietnamese-400','noto-latin-400','noto-latin-ext-400','noto-symbols-400','noto-math-400','noto-classic-symbols-400','noto-full-math-400']
};

export class UnsupportedPdfGlyph extends Error{
  readonly codepoints:string;
  chapterNumber?:number;
  constructor(grapheme:string){super('EXPORT_UNSUPPORTED_GLYPHS');this.name='UnsupportedPdfGlyph';
    // Numeric codepoints only: do not log or expose manuscript excerpts.
    this.codepoints=[...grapheme].map(c=>'U+'+c.codePointAt(0)!.toString(16).toUpperCase()).join(',');
  }
}

type FontKitFace={hasGlyphForCodePoint?:(codepoint:number)=>boolean};
type FontContext=PDFKit.PDFDocument&{_font?:{font?:FontKitFace}};
const segmenter=new Intl.Segmenter('und',{granularity:'grapheme'});
const allowedControls=new Set([9,10,13]);

export function registerUnicodeFonts(doc:PDFKit.PDFDocument){
  for(const [name,source] of Object.entries(fontFiles))
    doc.registerFont(name,locateFont(source.pkg,source.file));
}

function canRender(doc:PDFKit.PDFDocument,fontName:FontName,grapheme:string){
  doc.font(fontName);
  const face=(doc as FontContext)._font?.font;
  if(!face||typeof face.hasGlyphForCodePoint!=='function')throw new Error('EXPORT_FONT_UNAVAILABLE');
  return [...grapheme].every(c=>{
    const point=c.codePointAt(0)!;
    return allowedControls.has(point)||face.hasGlyphForCodePoint!(point);
  });
}

/**
 * FontKit verified grapheme-aware runs. No destructive substitution or silent
 * '?' glyphs: missing characters cause an explicit failure instead.
 */
export function unicodeRuns(doc:PDFKit.PDFDocument,text:string,style:FontStyle,
  cache:Map<string,FontName>,family:EditorialFontFamily|null=null):UnicodeRun[]{
  const preferred:Record<FontStyle,FontName>={regular:'noto-latin-400',bold:'noto-latin-700',italic:'noto-latin-400i',boldItalic:'noto-latin-700i'};
  const candidates=family==='noto'?[preferred[style],'noto-latin-ext-400' as const,...fallbacks[style]]:fallbacks[style];
  const runs:UnicodeRun[]=[];
  for(const {segment} of segmenter.segment(text)){
    // Typography normalization: U+202F (French narrow no-break space) is
    // commonly absent from font subsets. Keep a non-breaking space visually;
    // never drop the separator or abort the entire book.
    const shaped=segment==='\u202F'?'\u00A0':segment;
    let chosen:FontName|undefined;
    if([...shaped].every(c=>allowedControls.has(c.codePointAt(0)!))){
      chosen=runs.at(-1)?.font??candidates[0];
    }else{
      const key=(family??'style')+'|'+style+'|'+shaped;
      chosen=cache.get(key);
      if(!chosen){
        chosen=candidates.find(name=>canRender(doc,name,shaped));
        if(!chosen)throw new UnsupportedPdfGlyph(shaped);
        cache.set(key,chosen);
      }
    }
    if(runs.at(-1)?.font===chosen)runs[runs.length-1].text+=shaped;
    else runs.push({font:chosen!,text:shaped});
  }
  return runs;
}
