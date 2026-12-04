import {orderedListStart} from './docx-list-format.ts';
export const MAX_NATIVE_LIST_DEPTH=8;
export type ListNode={type?:string;attrs?:{start?:number};content?:ListNode[]};
export const isList=(node:ListNode)=>node.type==='orderedList'||node.type==='bulletList';
export const listIndent=(depth:number)=>720*(depth+1);
/** Each independent list receives its own instance and start, including nested
 * lists. Level-specific definitions avoid accidental restart of a parent list. */
export class NativeListNumbering{
 private definitions=new Map<string,{id:number;ordered:boolean;depth:number;start:number}>();
 private instances:{id:number;abstractId:number}[]=[];
 register(node:ListNode,depth:number){
  if(!Number.isInteger(depth)||depth<0||depth>MAX_NATIVE_LIST_DEPTH)throw Error('EXPORT_LIST_DEPTH_UNSUPPORTED');
  const ordered=node.type==='orderedList',start=ordered?orderedListStart(node.attrs?.start):1;
  const key=[ordered,depth,start].join(':');
  let definition=this.definitions.get(key);
  if(!definition){definition={id:this.definitions.size,ordered,depth,start};this.definitions.set(key,definition);}
  const id=this.instances.length+1;
  this.instances.push({id,abstractId:definition.id});return {id,depth};
 }
 get hasLists(){return this.instances.length>0;}
 xml(){
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+
   '<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'+
   [...this.definitions.values()].map(d=>'<w:abstractNum w:abstractNumId="'+d.id+'"><w:multiLevelType w:val="'+(d.depth?'multilevel':'singleLevel')+'"/>'+
   Array.from({length:d.depth+1},(_,i)=>'<w:lvl w:ilvl="'+i+'"><w:start w:val="'+(i===d.depth?d.start:1)+'"/><w:numFmt w:val="'+(d.ordered?'decimal':'bullet')+'"/><w:lvlText w:val="'+(d.ordered?'%' +(i+1)+'.':'•')+'"/><w:lvlJc w:val="left"/><w:pPr><w:tabs><w:tab w:val="num" w:pos="'+listIndent(i)+'"/></w:tabs><w:ind w:left="'+listIndent(i)+'" w:hanging="360"/></w:pPr></w:lvl>').join('')+'</w:abstractNum>').join('')+
   this.instances.map(n=>'<w:num w:numId="'+n.id+'"><w:abstractNumId w:val="'+n.abstractId+'"/></w:num>').join('')+'</w:numbering>';
 }
}
