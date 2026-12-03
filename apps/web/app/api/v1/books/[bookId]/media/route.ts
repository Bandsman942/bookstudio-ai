import {Prisma} from '@prisma/client';
import {prisma} from '@bookstudio/database';
import {EDITORIAL_IMAGE_TYPES,isMediaId,mediaRegistryCursor,parseEditorialMediaPatch} from '@bookstudio/domain';
import {activeUser} from '@/lib/auth';
import {errorResponse,isSameOrigin} from '@/lib/security';
import {publicScanStatus} from '@/lib/source-security-policy';

export const dynamic='force-dynamic';
export const runtime='nodejs';
type Ctx={params:Promise<{bookId:string}>};
const pageSize=50;
const roles=['OWNER','EDITOR','REVIEWER','VIEWER'] as const;
async function bookAccess(bookId:string,userId:string,write=false){
 if(!isMediaId(bookId))return null;
 return prisma.book.findFirst({where:{id:bookId,archivedAt:null,workspace:{memberships:{some:{userId,role:{in:write?['OWNER','EDITOR']:[...roles]}}}}},select:{id:true,workspaceId:true}});
}
export async function GET(req:Request,{params}:Ctx){
 const user=await activeUser();if(!user)return errorResponse('UNAUTHENTICATED',401);
 const {bookId}=await params;
 let cursor:string|undefined;
 try{cursor=mediaRegistryCursor(new URL(req.url).searchParams.get('after'));}catch{return errorResponse('MEDIA_CURSOR_INVALID',400);}
 try{
  if(!await bookAccess(bookId,user.id))return errorResponse('NOT_FOUND',404);
  const rows=await prisma.sourceSecurityRecord.findMany({
   where:{bookId,book:{archivedAt:null,workspace:{memberships:{some:{userId:user.id,role:{in:[...roles]}}}}},mediaType:{in:[...EDITORIAL_IMAGE_TYPES]},...(cursor?{id:{gt:cursor}}:{})},
   orderBy:{id:'asc'},take:pageSize+1,
   select:{id:true,storageName:true,byteSize:true,mediaType:true,sourceGeneration:true,mediaRevision:true,editorialTitle:true,altText:true,credit:true,status:true,sha256:true,scannerVersion:true,scannedAt:true}
  });
  const items=rows.slice(0,pageSize).map(row=>({id:row.id,name:row.storageName.slice(37),size:row.byteSize,mediaType:row.mediaType,generation:row.sourceGeneration,revision:row.mediaRevision,title:row.editorialTitle,altText:row.altText,credit:row.credit,scanStatus:publicScanStatus(row),insertable:false}));
  return Response.json({items,nextAfter:rows.length>pageSize?items.at(-1)!.id:null,mode:'metadata-only'},{headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch{return errorResponse('MEDIA_REGISTRY_UNAVAILABLE',503);}
}
export async function PATCH(req:Request,{params}:Ctx){
 if(!isSameOrigin(req))return errorResponse('ORIGIN_FORBIDDEN',403);
 if(Number(req.headers.get('content-length')||0)>8192)return errorResponse('MEDIA_METADATA_INVALID',413);
 const user=await activeUser();if(!user)return errorResponse('UNAUTHENTICATED',401);
 const {bookId}=await params;
 let patch:ReturnType<typeof parseEditorialMediaPatch>;
 try{
  // Bound the actual stream too, including requests without Content-Length.
  if(!req.body)return errorResponse('MEDIA_METADATA_INVALID',400);
  const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,raw='';
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;
   if(size>8192){await reader.cancel();return errorResponse('MEDIA_METADATA_INVALID',413);}
   raw+=decoder.decode(value,{stream:true});
  }
  raw+=decoder.decode();patch=parseEditorialMediaPatch(JSON.parse(raw));
 }catch{return errorResponse('MEDIA_METADATA_INVALID',400);}
 try{
  const book=await bookAccess(bookId,user.id,true);if(!book)return errorResponse('NOT_FOUND',404);
  const result=await prisma.$transaction(async tx=>{
   const row=await tx.sourceSecurityRecord.findFirst({where:{id:patch.id,bookId,book:{archivedAt:null,workspace:{memberships:{some:{userId:user.id,role:{in:['OWNER','EDITOR']}}}}},mediaType:{in:[...EDITORIAL_IMAGE_TYPES]}},select:{id:true,sourceGeneration:true,mediaRevision:true,status:true}});
   if(!row)return 'NOT_FOUND' as const;
   if(row.status==='REJECTED')return 'REJECTED' as const;
   if(row.sourceGeneration!==patch.generation||row.mediaRevision!==patch.revision)return 'CONFLICT' as const;
   const changed=await tx.sourceSecurityRecord.updateMany({where:{id:patch.id,bookId,sourceGeneration:patch.generation,mediaRevision:patch.revision,status:{not:'REJECTED'},mediaType:{in:[...EDITORIAL_IMAGE_TYPES]},book:{archivedAt:null,workspace:{memberships:{some:{userId:user.id,role:{in:['OWNER','EDITOR']}}}}}},data:{editorialTitle:patch.title,altText:patch.altText,credit:patch.credit,mediaRevision:{increment:1}}});
   if(changed.count!==1)return 'CONFLICT' as const;
   await tx.auditEvent.create({data:{actorId:user.id,workspaceId:book.workspaceId,subjectId:patch.id,action:'EDITORIAL_MEDIA_METADATA_UPDATED',metadata:{bookId,revision:patch.revision+1}}});
   return 'OK' as const;
  },{isolationLevel:Prisma.TransactionIsolationLevel.Serializable,maxWait:6000,timeout:12000});
  if(result==='NOT_FOUND')return errorResponse('NOT_FOUND',404);
  if(result==='REJECTED')return errorResponse('SOURCE_REJECTED',423);
  if(result==='CONFLICT')return errorResponse('MEDIA_METADATA_CONFLICT',409);
  return Response.json({ok:true,revision:patch.revision+1},{headers:{'Cache-Control':'private, no-store'}});
 }catch(e){if((e as {code?:string})?.code==='P2034')return errorResponse('MEDIA_METADATA_CONFLICT',409);return errorResponse('MEDIA_REGISTRY_UNAVAILABLE',503);}
}
