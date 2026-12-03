import type {ReactNode,SVGProps} from 'react';

/** Shared, self-hosted 24px outline icon system (no network font or icon CDN). */
const paths={
  library:<><rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M6.5 8h0M17.5 8h0M6.5 14h0M17.5 14h0"/></>,
  search:<><circle cx="10.8" cy="10.8" r="6.4"/><path d="m16 16 5 5"/></>,
  archive:<><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v11h14V9M10 13h4"/></>,
  template:<><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
  book:<><path d="M12 6c-2-1.5-5-2-9-2v15c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2Z"/><path d="M12 6v15"/></>,
  chapter:<><path d="M6 3h9l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 13h8M8 17h5"/></>,
  manuscript:<><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></>,
  image:<><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m3 16 5-4 4 4 4-6 5 6"/></>,
  files:<><path d="M8 4h9l4 4v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M17 4v5h4M3 8v11"/></>,
  upload:<><path d="M12 16V3m0 0-5 5m5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></>,
  download:<><path d="M12 3v13m0 0-5-5m5 5 5-5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></>,
  plus:<><path d="M12 5v14M5 12h14"/></>,
  refresh:<><path d="M20 11a8 8 0 0 0-14-4L3 10m0-5v5h5"/><path d="M4 13a8 8 0 0 0 14 4l3-3m0 5v-5h-5"/></>,
  chart:<><path d="M4 20V12m5 8V8m5 12V4m5 16V10"/><path d="M2 21h20"/></>,
  history:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  comment:<><path d="M20 15a4 4 0 0 1-4 4H7l-4 3V7a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4Z"/><path d="M7 9h9M7 13h6"/></>,
  edit:<><path d="m14 6 4 4M4 20l4-.7L20 7.3a2.5 2.5 0 0 0-3.5-3.5L4.7 15.7 4 20Z"/></>,
  trash:<><path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6"/></>,
  chevronRight:<><path d="m9 5 7 7-7 7"/></>,
  arrowLeft:<><path d="m12 19-7-7 7-7M5 12h15"/></>,
  shield:<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></>,
  check:<><path d="m5 12 5 5L20 7"/></>,
  sparkles:<><path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3ZM19 17l.7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7L19 17Z"/></>,
  folder:<><path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3Z"/></>,
  warning:<><path d="M10.3 4.3a2 2 0 0 1 3.4 0l8 14A2 2 0 0 1 20 21H4a2 2 0 0 1-1.7-2.7l8-14Z"/><path d="M12 9v4M12 17h.01"/></>,
  info:<><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/></>,
  view:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18M8 9v10"/></>,
  focus:<><path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/><rect x="8" y="8" width="8" height="8" rx="1"/></>,
  panelLeft:<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/></>,
  panelRight:<><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/></>,
  pageBreak:<><path d="M5 3h14v6H5zM5 15h14v6H5zM2 12h4m3 0h6m3 0h4"/></>,
  page:<><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
  x:<><path d="M5 5l14 14M19 5 5 19"/></>,
  bold:<><path d="M6 4h6a4 4 0 0 1 0 8H6m6 0a4 4 0 0 1 0 8H6V4"/></>,
  italic:<><path d="M10 4h10M4 20h10M15 4 9 20"/></>,
  underline:<><path d="M6 4v8a6 6 0 0 0 12 0V4M4 21h16"/></>,
  strike:<><path d="M6 6c1-3 10-3 11 1M7 11c2 1 4 1 6 2s5 2 4 5-9 4-11 0M3 12h18"/></>,
  code:<><path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-14-4 16"/></>,
  bullet:<><path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r=".8"/><circle cx="4" cy="12" r=".8"/><circle cx="4" cy="18" r=".8"/></>,
  ordered:<><path d="M10 5h11M10 12h11M10 19h11M3 3h2v5M3 8h4M3 11h3v2l-3 3h4M3 18h4l-2 2h2v2H3"/></>,
  quote:<><path d="M4 10c0-4 2-6 5-7v2c-2 1-3 3-3 5h4v8H3v-6Zm11 0c0-4 2-6 5-7v2c-2 1-3 3-3 5h4v8h-7v-6Z"/></>,
  codeBlock:<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="m10 8-4 4 4 4m4-8 4 4-4 4"/></>,
  divider:<><path d="M4 12h16M8 5h8M8 19h8"/></>,
  hardBreak:<><path d="M20 5v7a4 4 0 0 1-4 4H4m5-5-5 5 5 5"/></>,
  clear:<><path d="m4 14 10-10 7 7-9 9H8l-4-4Zm3-3 7 7m0 2h7"/></>,
  undo:<><path d="M9 4 3 10l6 6M3 10h11a6 6 0 0 1 6 6v3"/></>,
  redo:<><path d="m15 4 6 6-6 6m6-6H10a6 6 0 0 0-6 6v3"/></>,
  link:<><path d="m10 13 4-4m-6 6-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0m2 3 2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0)"/></>,
  unlink:<><path d="m8 15-2 2a4 4 0 0 1-5-6l3-3m12 1 2-2a4 4 0 0 1 5 6l-3 3M3 3l18 18M10 3v3m4 12v3"/></>,
  styles:<><path d="m3 19 7-15 7 15M6 13h8m4 0h3v6m-3-3h3"/></>,
  alignLeft:<><path d="M3 5h18M3 10h12M3 15h18M3 20h12"/></>,
  alignCenter:<><path d="M3 5h18M6 10h12M3 15h18M6 20h12"/></>,
  alignRight:<><path d="M3 5h18M9 10h12M3 15h18M9 20h12"/></>,
  alignJustify:<><path d="M3 5h18M3 10h18M3 15h18M3 20h18"/></>,
  indent:<><path d="M3 5h18M10 10h11M10 15h11M3 20h18m0-11 4 3-4 3"/></>,
  lineSpacing:<><path d="M6 4v16m-3-3 3 3 3-3M3 7l3-3 3 3m4 0h8m-8 5h8m-8 5h8"/></>,
  textColor:<><path d="m5 16 7-13 7 13M8 11h8"/><path d="M3 21h18" stroke="var(--ribbon-swatch,currentColor)" strokeWidth="3"/></>,
  highlight:<><path d="m7 12 8-8 5 5-8 8-5-5Zm0 0-3 5 3 3 5-3"/><path d="M3 22h18" stroke="var(--ribbon-swatch,currentColor)" strokeWidth="3"/></>,
  superscript:<><path d="m4 10 10 10M14 10 4 20m12-16c0-3 5-3 5 0 0 2-5 3-5 5h5"/></>,
  subscript:<><path d="m3 4 10 10M13 4 3 14m13 1c0-3 5-3 5 0 0 2-5 3-5 6h5"/></>,
  symbol:<><path d="M4 19h5v-3C1 10 6 3 12 3s11 7 3 13v3h5"/></>,
  note:<><path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h5"/></>,
  noteAdd:<><path d="M4 3h10l4 4v5M13 3v5h5M4 3v18h8M8 12h4m5 4v6m-3-3h6"/></>,
  table:<><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M3 14h18M9 4v16M15 4v16"/></>,
  rowAbove:<><rect x="3" y="10" width="18" height="11" rx="1"/><path d="M3 15h18M9 10v11M15 10v11M12 2v6M9 5h6"/></>,
  rowBelow:<><rect x="3" y="3" width="18" height="11" rx="1"/><path d="M3 8h18M9 3v11M15 3v11M12 16v6m-3-3h6"/></>,
  columnLeft:<><rect x="10" y="3" width="11" height="18" rx="1"/><path d="M15 3v18M10 9h11M10 15h11M5 9v6m-3-3h6"/></>,
  columnRight:<><rect x="3" y="3" width="11" height="18" rx="1"/><path d="M8 3v18M3 9h11M3 15h11m5-6v6m-3-3h6"/></>,
  rowDelete:<><rect x="3" y="3" width="18" height="12" rx="1"/><path d="M3 9h18M9 3v12M15 3v12m-6 3 6 5m0-5-6 5"/></>,
  columnDelete:<><rect x="3" y="3" width="12" height="18" rx="1"/><path d="M9 3v18M3 9h12M3 15h12m3-6 5 6m0-6-5 6"/></>,
  cellMerge:<><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 12h18M12 5v7m-6 3 3-3m-3 3 3 3m9-3-3-3m3 3-3 3"/></>,
  cellSplit:<><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M12 5v14M9 12H5m2-2-2 2 2 2m8-2h4m-2-2 2 2-2 2"/></>,
  tableHeader:<><rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M3 14h18M9 9v11M15 9v11"/><path d="M5 6.5h14" strokeWidth="3"/></>,
  tableDelete:<><rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/><path d="m5 5 14 14m0-14L5 19" strokeWidth="2.4"/></>
} as const;

export type AppIconName=keyof typeof paths;
type Props={name:AppIconName;size?:number;className?:string} & Omit<SVGProps<SVGSVGElement>,'children'|'width'|'height'>;

/** Icons are decorative; adjacent text or button aria-label carries meaning. */
export default function AppIcon({name,size=18,className,...props}:Props){
  const glyph:ReactNode=paths[name];
  return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size}
    viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
    focusable="false" className={className??'app-icon'} {...props}>{glyph}</svg>;
}
