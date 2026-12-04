import {paragraphLayout,type ParagraphLayout} from '@bookstudio/domain';
export type ReviewedLayout=Partial<NonNullableLayout>;
type NonNullableLayout={textAlign:NonNullable<ParagraphLayout['textAlign']>;firstLineIndent:number;lineSpacing:number};
type WordProperty={name:string;attrs:Record<string,string>};
const keys=['textAlign','firstLineIndent','lineSpacing'] as const;
export function validateReviewedLayout(value:unknown):ReviewedLayout{
 if(value===undefined)return {};
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!keys.includes(k as typeof keys[number])))throw Error('DOCX_BLOCKS_INVALID');
 const raw=value as Record<string,unknown>;
 if(Object.values(raw).some(v=>v===null||v===undefined))throw Error('DOCX_BLOCKS_INVALID');
 const parsed=paragraphLayout(raw);
 return Object.fromEntries(Object.entries(parsed).filter(([,v])=>v!==null)) as ReviewedLayout;
}
/** Map only exactly representable direct properties; never round or resolve
 * inherited styles, direction-dependent alignment or unsupported dimensions. */
export function directWordLayout(properties:readonly WordProperty[]){
 const layout:ReviewedLayout={};let unsupported=false;
 const directional=properties.some(p=>p.name==='bidi'||p.name==='textDirection'||p.name==='mirrorIndents');
 const seen=new Set<string>();
 for(const {name,attrs} of properties){
   if(seen.has(name)){unsupported=true;continue;}seen.add(name);
   if(name==='pStyle')continue;
   if(name==='jc'){
     const map={left:'left',center:'center',right:'right',both:'justify'} as const;
     if(!directional&&Object.hasOwn(map,attrs.val)&&Object.keys(attrs).length===1)layout.textAlign=map[attrs.val as keyof typeof map];
     else unsupported=true;
   }else if(name==='ind'){
     const map={'0':0,'240':12,'480':24,'720':36} as const;
     if(!directional&&Object.hasOwn(map,attrs.firstLine)&&!Object.hasOwn(attrs,'hanging')&&!Object.hasOwn(attrs,'hangingChars')&&!Object.hasOwn(attrs,'firstLineChars')){
       layout.firstLineIndent=map[attrs.firstLine as keyof typeof map];
       if(Object.keys(attrs).some(k=>k!=='firstLine'))unsupported=true;
     }else unsupported=true;
   }else if(name==='spacing'){
     const map={'240':1,'360':1.5,'480':2} as const;
     if((attrs.lineRule===undefined||attrs.lineRule==='auto')&&Object.hasOwn(map,attrs.line)){
       layout.lineSpacing=map[attrs.line as keyof typeof map];
       if(Object.keys(attrs).some(k=>k!=='line'&&k!=='lineRule'))unsupported=true;
     }else unsupported=true;
   }else unsupported=true;
 }
 return {layout:validateReviewedLayout(layout),unsupported};
}
