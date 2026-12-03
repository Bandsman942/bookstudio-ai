/** Metadata only. A confirmed source or clean verdict never authorizes figure rendering. */
export const EDITORIAL_IMAGE_TYPES=['image/png','image/jpeg','image/webp'] as const;
export function isEditorialImageType(value:unknown):value is typeof EDITORIAL_IMAGE_TYPES[number]{
 return typeof value==='string'&&(EDITORIAL_IMAGE_TYPES as readonly string[]).includes(value);
}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function isMediaId(value:unknown):value is string{return typeof value==='string'&&uuid.test(value);}
export type EditorialMediaPatch={id:string;generation:string;revision:number;title:string|null;altText:string|null;credit:string|null};
export function parseEditorialMediaPatch(value:unknown):EditorialMediaPatch{
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error('MEDIA_METADATA_INVALID');
 const v=value as Record<string,unknown>;
 if(Object.keys(v).length!==6||!isMediaId(v.id)||!isMediaId(v.generation)||typeof v.revision!=='number'||!Number.isSafeInteger(v.revision)||v.revision<0||v.revision>=2147483647)throw Error('MEDIA_METADATA_INVALID');
 function field(key:string,max:number){
  const raw=v[key];if(typeof raw!=='string'||raw.length>max||/[\u0000-\u001f\u007f]/u.test(raw))throw Error('MEDIA_METADATA_INVALID');
  return raw.trim()||null;
 }
 return {id:v.id,generation:v.generation,revision:v.revision,title:field('title',180),altText:field('altText',500),credit:field('credit',300)};
}
export function mediaRegistryCursor(value:string|null):string|undefined{
 if(value===null)return undefined;
 if(!isMediaId(value))throw Error('MEDIA_CURSOR_INVALID');
 return value;
}
