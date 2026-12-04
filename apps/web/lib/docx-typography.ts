import {TEXT_COLORS,HIGHLIGHT_COLORS,EDITORIAL_FONT_FAMILIES,isEditorialFontFamily,isEditorialFontSize,scientificStyle,type EditorialFontFamily,type EditorialFontSize} from '@bookstudio/domain';
export type DocxTypography={fontFamily?:EditorialFontFamily;fontSize?:EditorialFontSize;color?:keyof typeof TEXT_COLORS;highlight?:keyof typeof HIGHLIGHT_COLORS;script?:'superscript'|'subscript'};
const invalid=():never=>{throw Error('DOCX_BLOCKS_INVALID');};
export function validateDocxTypography(value:unknown):DocxTypography|undefined{
 if(value===undefined)return;
 if(!value||typeof value!=='object'||Array.isArray(value))invalid();
 const x=value as Record<string,unknown>;
 if(!Object.keys(x).length||Object.keys(x).some(k=>!['fontFamily','fontSize','color','highlight','script'].includes(k)))invalid();
 if(x.fontFamily!==undefined&&!isEditorialFontFamily(x.fontFamily)||x.fontSize!==undefined&&!isEditorialFontSize(x.fontSize)||x.color!==undefined&&(typeof x.color!=='string'||!Object.hasOwn(TEXT_COLORS,x.color))||x.highlight!==undefined&&(typeof x.highlight!=='string'||!Object.hasOwn(HIGHLIGHT_COLORS,x.highlight))||x.script!==undefined&&(typeof x.script!=='string'||!['superscript','subscript'].includes(x.script)))invalid();
 if(Object.values(x).some(v=>v===undefined||v===null))invalid();
 return {...(x.fontFamily!==undefined?{fontFamily:x.fontFamily as EditorialFontFamily}:{}),...(x.fontSize!==undefined?{fontSize:x.fontSize as EditorialFontSize}:{}),...(x.color!==undefined?{color:x.color as keyof typeof TEXT_COLORS}:{}),...(x.highlight!==undefined?{highlight:x.highlight as keyof typeof HIGHLIGHT_COLORS}:{}),...(x.script!==undefined?{script:x.script as DocxTypography['script']}:{})};
}
export function typographyMarks(value:DocxTypography|undefined){
 const f=validateDocxTypography(value);
 const marks:{type:string;attrs?:Record<string,unknown>}[]=[];
 if(f?.fontFamily)marks.push({type:'editorialFontFamily',attrs:{family:f.fontFamily}});
 if(f?.fontSize)marks.push({type:'editorialFontSize',attrs:{pt:f.fontSize}});
 if(f?.color)marks.push({type:'editorialColor',attrs:{color:f.color}});
 if(f?.highlight)marks.push({type:'editorialHighlight',attrs:{color:f.highlight}});
 if(f?.script)marks.push({type:f.script});
 scientificStyle(marks);return marks;
}
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const attributes=(el:Element)=>Object.fromEntries(Array.from(el.attributes).filter(a=>a.namespaceURI===W).map(a=>[a.localName,a.value]));
const paletteKey=<T extends Record<string,string>>(palette:T,value:string)=>Object.entries(palette).find(([,hex])=>hex.toUpperCase()===value.toUpperCase())?.[0] as keyof T|undefined;
/** Exact mappings only. Never round sizes, substitute fonts, or fetch themes. */
export function wordRunTypography(properties:Element[],allowFonts:boolean,warnings:Set<string>){
 const format:DocxTypography={};
 for(const property of properties){
  const name=property.localName,a=attributes(property),raw=a.val;
  if(name==='rFonts'){
   const values=Object.entries(a).filter(([k])=>['ascii','hAnsi','cs','eastAsia'].includes(k)).map(([,v])=>v.toLowerCase());
   const family=Object.entries(EDITORIAL_FONT_FAMILIES).find(([,label])=>values.length&&values.every(v=>v===label.toLowerCase()))?.[0] as EditorialFontFamily|undefined;
   if(!allowFonts||!a.ascii||!a.hAnsi||!family||(a.hint!==undefined&&!['default','eastAsia','cs'].includes(a.hint))||Object.keys(a).some(k=>!['ascii','hAnsi','cs','eastAsia','hint'].includes(k))){warnings.add('FONT_FAMILY_REVIEW');continue;}
   format.fontFamily=family;
  }else if(name==='sz'){
   const pt=raw&&/^[1-9]\d{0,2}$/.test(raw)?Number(raw)/2:null;
   const complex=properties.find(p=>p.localName==='szCs');
   if(!allowFonts||!isEditorialFontSize(pt)||Object.keys(a).length!==1||complex&&(complex.getAttributeNS(W,'val')!==raw||Object.keys(attributes(complex)).length!==1)){warnings.add('FONT_SIZE_REVIEW');continue;}
   format.fontSize=pt;
  }else if(name==='szCs'){
   if(!properties.some(p=>p.localName==='sz'))warnings.add('FONT_SIZE_REVIEW');
  }else if(name==='color'){
   const color=raw?paletteKey(TEXT_COLORS,raw):undefined;
   if(Object.keys(a).length!==1||!color){if(raw!=='auto'||Object.keys(a).length!==1)warnings.add('COLOR_REVIEW');continue;}
   format.color=color;
  }else if(name==='highlight'){
   const key=Object.entries(HIGHLIGHT_COLORS).find(([,v])=>v.word===raw)?.[0] as keyof typeof HIGHLIGHT_COLORS|undefined;
   if(raw==='none'&&Object.keys(a).length===1)continue;
   if(!key||Object.keys(a).length!==1){warnings.add('COLOR_REVIEW');continue;}
   format.highlight=key;
   warnings.add('HIGHLIGHT_NORMALIZED');
  }else if(name==='shd'){
   // The existing exporter uses clear shading to encode its finite palette.
   const key=Object.entries(HIGHLIGHT_COLORS).find(([,v])=>v.hex===a.fill?.toUpperCase())?.[0] as keyof typeof HIGHLIGHT_COLORS|undefined;
   if((a.val===undefined||a.val==='clear')&&['auto',undefined].includes(a.color)&&a.fill==='auto'&&Object.keys(a).every(k=>['val','color','fill'].includes(k)))continue;
   if(!key||(a.val!==undefined&&a.val!=='clear')||Object.keys(a).some(k=>!['val','color','fill'].includes(k))||!['auto',undefined].includes(a.color)){warnings.add('COLOR_REVIEW');continue;}
   if(!properties.some(p=>p.localName==='highlight'&&p.getAttributeNS(W,'val')!=='none'))format.highlight=key;
  }else if(name==='vertAlign'){
   if(raw==='baseline'&&Object.keys(a).length===1)continue;
   if(!['superscript','subscript'].includes(raw)||Object.keys(a).length!==1){warnings.add('SCRIPT_REVIEW');continue;}
   format.script=raw as DocxTypography['script'];
  }
 }
 return Object.keys(format).length?validateDocxTypography(format):undefined;
}
export const WORD_TYPOGRAPHY_PROPERTIES=['rFonts','sz','szCs','color','highlight','shd','vertAlign'];
