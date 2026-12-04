import {wordHeadingLevel,type ReviewedHeadingLevel} from './docx-heading-level.ts';
export const WORD_NS='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
export const children=(el:Element,tag?:string)=>Array.from(el.children).filter(n=>n.namespaceURI===WORD_NS&&(!tag||n.localName===tag));
export const val=(el:Element|undefined,tag:string)=>{const c=el?children(el,tag):[];return c.length===1?c[0].getAttributeNS(WORD_NS,'val'):null;};
export function mergeWordProperties(...layers:(Element|undefined)[]){
 const map=new Map<string,Element>();
 for(const layer of layers)if(layer)for(const p of children(layer)){
  const old=map.get(p.localName);
  if(old&&['ind','spacing','numPr','rFonts'].includes(p.localName)){
   const merged=old.cloneNode(true) as Element;
   if(p.localName==='rFonts')for(const key of ['ascii','hAnsi','cs','eastAsia']){
    if(p.hasAttributeNS(WORD_NS,key))merged.removeAttributeNS(WORD_NS,key+'Theme');
    if(p.hasAttributeNS(WORD_NS,key+'Theme'))merged.removeAttributeNS(WORD_NS,key);
   }
   for(const attr of Array.from(p.attributes))merged.setAttributeNS(attr.namespaceURI,attr.name,attr.value);
   if(p.localName==='numPr'){
    for(const next of children(p)){for(const previous of children(merged,next.localName))merged.removeChild(previous);merged.appendChild(next.cloneNode(true));}
   }
   map.set(p.localName,merged);
  }else map.set(p.localName,p);
 }
 return [...map.values()];
}
type Style={p?:Element;r?:Element;heading:ReviewedHeadingLevel|null};
/** Bounded local basedOn traversal. Nothing is loaded from linked templates. */
export function wordStyles(doc:Document|undefined,warnings:Set<string>){
 const styles=new Map<string,Element|null>(),cache=new Map<string,Style>();
 let defaultParagraph:string|undefined;
 if(doc){
  if(doc.documentElement.localName!=='styles'||doc.documentElement.namespaceURI!==WORD_NS)throw Error('DOCX_INVALID_XML');
  const list=children(doc.documentElement,'style');if(list.length>2048)throw Error('DOCX_ARCHIVE_LIMIT');
  for(const node of list){const id=node.getAttributeNS(WORD_NS,'styleId');if(!id)continue;
   styles.set(id,styles.has(id)?null:node);
   if(node.getAttributeNS(WORD_NS,'type')==='paragraph'&&['1','true','on'].includes(node.getAttributeNS(WORD_NS,'default')??''))defaultParagraph=id;
  }
 }
 const defaults=doc?children(doc.documentElement,'docDefaults')[0]:undefined;
 const pDefault=defaults?children(children(defaults,'pPrDefault')[0]??defaults,'pPr')[0]:undefined;
 const rDefault=defaults?children(children(defaults,'rPrDefault')[0]??defaults,'rPr')[0]:undefined;
 function resolve(id:string|undefined):Style{
  if(!id)return {heading:null};if(cache.has(id))return cache.get(id)!;
  const path:Element[]=[],seen=new Set<string>();let key:string|null=id,heading=wordHeadingLevel(id);
  while(key){
   if(seen.has(key)||path.length>=16){warnings.add('STYLE_CHAIN_REVIEW');break;}
   seen.add(key);const node=styles.get(key);
   if(!node){if(!wordHeadingLevel(key))warnings.add('STYLE_CHAIN_REVIEW');break;}
   path.unshift(node);key=val(node,'basedOn');if(heading===null&&key)heading=wordHeadingLevel(key);
  }
  const combine=(tag:string)=>{
   const all=path.map(n=>children(n,tag)[0]);
   if(tag==='rPr')for(const key of ['b','i','strike'])if(all.filter(p=>p&&children(p,key).length).length>1)warnings.add('STYLE_TOGGLE_REVIEW');
   const props=mergeWordProperties(...all);
   if(!props.length)return undefined;
   const el=path[0].ownerDocument.createElementNS(WORD_NS,'w:'+tag);for(const p of props)el.appendChild(p.cloneNode(true));return el;
  };
  const result={p:combine('pPr'),r:combine('rPr'),heading};if(styles.get(id))cache.set(id,result);return result;
 }
 return {paragraph:(id:string|undefined)=>resolve(id||defaultParagraph),character:resolve,pDefault,rDefault};
}
