import {children,val,WORD_NS} from './docx-word-styles.ts';
import {wordListInteger,MAX_LIST_ORDINAL,type ReviewedList} from './docx-list-format.ts';
type Level={kind:'bullet'|'decimal';start:number;restart:number;normalized:boolean};
/** OOXML counters are tracked per instance and level, including starts/overrides. */
export function wordNumbering(doc:Document|undefined,warnings:Set<string>){
 const instances=new Map<number,Map<number,Level>|null>(),abstracts=new Map<number,Element|null>();
 if(doc){
  const root=doc.documentElement;if(root.localName!=='numbering'||root.namespaceURI!==WORD_NS)throw Error('DOCX_INVALID_XML');
  if(children(root).length>8192)throw Error('DOCX_ARCHIVE_LIMIT');
  for(const node of children(root,'abstractNum')){const id=wordListInteger(node.getAttributeNS(WORD_NS,'abstractNumId'),true);if(id!==null)abstracts.set(id,abstracts.has(id)?null:node);}
  for(const num of children(root,'num')){
   const id=wordListInteger(num.getAttributeNS(WORD_NS,'numId'));if(id===null)continue;
   const aid=wordListInteger(val(num,'abstractNumId'),true),base=aid===null?null:abstracts.get(aid);
   if(!base||instances.has(id)||children(base).some(n=>['numStyleLink','styleLink'].includes(n.localName))){instances.set(id,null);continue;}
   const levels=new Map<number,Level>();let bad=false;
   const overrides=children(num,'lvlOverride');
   for(const source of children(base,'lvl')){
    const depth=wordListInteger(source.getAttributeNS(WORD_NS,'ilvl'),true,8);if(depth===null||levels.has(depth)){bad=true;continue;}
    const matching=overrides.filter(n=>n.getAttributeNS(WORD_NS,'ilvl')===String(depth));if(matching.length>1){bad=true;continue;}
    const override=matching[0],replacement=override?children(override,'lvl'):[];
    if(replacement.length>1){bad=true;continue;}
    const level=replacement[0]??source,format=val(level,'numFmt'),pattern=val(level,'lvlText');
    const startRaw=override?val(override,'startOverride'):null;
    const start=wordListInteger(startRaw??val(level,'start')??'1',false,MAX_LIST_ORDINAL);
    const restartRaw=val(level,'lvlRestart'),restart=restartRaw===null?depth:wordListInteger(restartRaw,true,depth);
    if(start===null||restart===null||children(level).some(n=>['pStyle','lvlPicBulletId','isLgl'].includes(n.localName))||!(format==='decimal'&&pattern==='%'+(depth+1)+'.'||format==='bullet'&&pattern&&pattern.length<=8)){continue;}
    levels.set(depth,{kind:format as Level['kind'],start,restart,normalized:format==='bullet'&&pattern!=='•'});
   }
   instances.set(id,bad?null:levels);
  }
 }
 const counts=new Map<string,number>();
 return (props:Element[]):ReviewedList|undefined=>{
  const n=props.find(p=>p.localName==='numPr');if(!n)return;
  const group=wordListInteger(val(n,'numId'),true),depth=wordListInteger(val(n,'ilvl')??'0',true,8);
  if(group===0)return;
  const levels=group===null?null:instances.get(group),def=depth===null?null:levels?.get(depth);
  if(!def||group===null||depth===null||children(n).some(c=>!['numId','ilvl'].includes(c.localName))){warnings.add('LIST_STRUCTURE_REVIEW');return;}
  const key=group+':'+depth,ordinal=counts.get(key)??def.start;
  counts.set(key,ordinal+1);
  for(const [d,level] of levels!)if(d>depth&&level.restart!==0&&depth<level.restart)counts.delete(group+':'+d);
  if(ordinal>MAX_LIST_ORDINAL){warnings.add('LIST_STRUCTURE_REVIEW');return;}
  if(def.normalized)warnings.add('LIST_BULLET_NORMALIZED');
  return {kind:def.kind,group,ordinal,...(depth?{depth}:{})};
 };
}
