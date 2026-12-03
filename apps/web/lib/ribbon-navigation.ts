export const RIBBON_TABS=['file','home','insert','layout','references','review','view'] as const;
export type RibbonTab=typeof RIBBON_TABS[number];
/** Read-only and A4/resource modes never expose live document mutations. */
export function availableRibbonTabs(canEdit:boolean,paged:boolean,resourceOpen:boolean,hasWorkspace:boolean,hasView:boolean):RibbonTab[]{
 const tabs=RIBBON_TABS.filter(tab=>{
  if(tab==='file'||tab==='review')return hasWorkspace;
  if(tab==='view')return hasView;
  return canEdit&&!paged&&!resourceOpen;
 });
 return [...tabs];
}
export function visibleRibbonTab(tabs:readonly RibbonTab[],preferred:RibbonTab):RibbonTab{
 return tabs.includes(preferred)?preferred:tabs.includes('view')?'view':tabs[0]??'home';
}
export function nextRibbonTab(tabs:readonly RibbonTab[],current:RibbonTab,key:string):RibbonTab|null{
 if(!tabs.length)return null;
 const i=tabs.indexOf(current);
 if(key==='Home')return tabs[0];
 if(key==='End')return tabs[tabs.length-1];
 if(key==='ArrowLeft')return tabs[(Math.max(i,0)+tabs.length-1)%tabs.length];
 if(key==='ArrowRight')return tabs[(Math.max(i,0)+1)%tabs.length];
 return null;
}
