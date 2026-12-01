import {prisma} from '@bookstudio/database';
import {activeUser,accessToBook} from '@/lib/auth';
import {errorResponse} from '@/lib/security';
import {renderReadingPdf,UnsupportedPdfGlyph} from '@/lib/pdf-export';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(req:Request,{params}:{params:Promise<{bookId:string;chapterId:string}>}){
 const user=await activeUser();if(!user)return errorResponse('UNAUTHENTICATED',401);
 const {bookId,chapterId}=await params;
 const book=await accessToBook(bookId,user.id,false);
 const chapter=book?.editions[0]?.manuscript?.chapters.find(c=>c.id===chapterId);
 if(!book||!chapter)return errorResponse('NOT_FOUND',404);
 const expected=new URL(req.url).searchParams.get('revision');
 if(expected!==String(chapter.revisionSeq))return errorResponse('REVISION_CONFLICT',409);
 const source=await prisma.documentRevision.findUnique({where:{chapterId_sequence:{chapterId,sequence:chapter.revisionSeq}}});
 if(!source)return errorResponse('REVISION_MISSING',503);
 try{
  let pages=0;
  const data=await renderReadingPdf(book.title,[{title:chapter.title,content:source.content}],{chapterPreview:true,onPageCount:n=>{pages=n;}});
  return new Response(new Uint8Array(data),{headers:{'Content-Type':'application/pdf','Content-Disposition':'inline; filename="chapter-preview.pdf"','Cache-Control':'private, no-store, max-age=0','X-Content-Type-Options':'nosniff','X-BookStudio-Pages':String(pages),'X-BookStudio-Revision':String(chapter.revisionSeq)}});
 }catch(error){
  if(error instanceof UnsupportedPdfGlyph)return errorResponse('EXPORT_UNSUPPORTED_GLYPHS',422);
  if(error instanceof Error&&error.message==='EXPORT_TABLE_LAYOUT_UNSUPPORTED')return errorResponse(error.message,422);
  if(error instanceof Error&&error.message==='EXPORT_TOO_LARGE')return errorResponse(error.message,413);
  return errorResponse('EXPORT_FAILED',503);
 }
}
