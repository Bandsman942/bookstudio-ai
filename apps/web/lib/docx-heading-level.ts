/** Explicit built-in style names only. Custom styles and aliases are not
 * inferred: their Word inheritance may not correspond to a semantic level. */
export type ReviewedHeadingLevel=1|2|3;
export function wordHeadingLevel(style:string):ReviewedHeadingLevel|null{
 const hit=/^(?:heading|titre)[\s_-]*([1-9])$/i.exec(style.trim());
 if(!hit)return null;
 const n=Number(hit[1]);
 return n===1||n===2||n===3?n:null;
}
export function isUnsupportedWordHeading(style:string):boolean{
 return /^(?:heading|titre)[\s_-]*[4-9]$/i.test(style.trim());
}
export function isReviewedHeadingLevel(value:unknown):value is ReviewedHeadingLevel{
 return value===1||value===2||value===3;
}
