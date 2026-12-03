import {createHash} from 'node:crypto';
import {Prisma} from '@prisma/client';
import {prisma} from '@bookstudio/database';
import {activeUser} from '@/lib/auth';
import {errorResponse} from '@/lib/security';
import {parseSearchParams,SEARCH_PAGE_SIZE,SEARCH_MAX_OFFSET} from '@/lib/search-paging';
import {savedOccurrencePage,type SavedChapter} from '@/lib/book-search-occurrences';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function GET(req:Request,{params}:{params:Promise<{bookId:string}>}){
 const user=await activeUser();if(!user)return errorResponse('UNAUTHENTICATED',401);
 const {bookId}=await params;
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(bookId))return errorResponse('NOT_FOUND',404);
 let q:string,offset:number;
 try{const parsed=parseSearchParams(new URL(req.url).searchParams);if(parsed.bookId!==null)throw Error();({q,offset}=parsed);}catch{return errorResponse('SEARCH_QUERY_INVALID',400);}
 try{
   const allowed=await prisma.book.findFirst({where:{id:bookId,archivedAt:null,workspace:{memberships:{some:{userId:user.id}}}},select:{id:true}});
   if(!allowed)return errorResponse('NOT_FOUND',404);
   // Bound the data transferred to the runtime before aggregating any content.
   // The membership condition is repeated in the statement, not just the preliminary check.
   const [row]=await prisma.$queryRaw<{allowed:boolean;tooLarge:boolean;chapters:SavedChapter[]}[]>(Prisma.sql`
     WITH authorized AS (
       SELECT b.id FROM books b WHERE b.id=${bookId}::uuid AND b.archived_at IS NULL
       AND EXISTS(SELECT 1 FROM memberships m WHERE m.workspace_id=b.workspace_id AND m.user_id=${user.id}::uuid)
     ), chapters AS MATERIALIZED (
       SELECT c.id AS "chapterId",c.title AS "chapterTitle",c.revision_seq AS revision,c.position,r.content
       FROM authorized b JOIN editions e ON e.book_id=b.id
       JOIN manuscripts m ON m.edition_id=e.id JOIN chapters c ON c.manuscript_id=m.id
       JOIN document_revisions r ON r.chapter_id=c.id AND r.sequence=c.revision_seq
       WHERE c.deleted_at IS NULL AND e.number=(SELECT max(e2.number) FROM editions e2 WHERE e2.book_id=b.id)
       ORDER BY c.position,c.id LIMIT 501
     ), budget AS (
       SELECT count(*)>500 OR coalesce(sum(octet_length(content::text)),0)>20971520 AS exceeded FROM chapters
     )
     SELECT EXISTS(SELECT 1 FROM authorized) AS allowed, budget.exceeded AS "tooLarge",
     CASE WHEN budget.exceeded THEN '[]'::jsonb ELSE
       coalesce((SELECT jsonb_agg(to_jsonb(chapters) - 'position' ORDER BY position,"chapterId") FROM chapters),'[]'::jsonb)
     END AS chapters FROM budget
   `);
   if(!row?.allowed)return errorResponse('NOT_FOUND',404);
   if(row.tooLarge)return errorResponse('SEARCH_BOOK_TOO_LARGE',422);
   const revisionToken=createHash('sha256').update(JSON.stringify(row.chapters.map(c=>[c.chapterId,c.chapterTitle,c.revision]))).digest('hex');
   const result=savedOccurrencePage(row.chapters,q,offset,SEARCH_PAGE_SIZE);
   const hasMore=offset+result.hits.length<result.total;
   const limitReached=hasMore&&offset>=SEARCH_MAX_OFFSET;
   return Response.json({...result,revisionToken,query:q,bookId,offset,hasMore,limitReached,nextOffset:hasMore&&!limitReached?offset+SEARCH_PAGE_SIZE:null,scope:'saved-current-book-occurrences'},{headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
 }catch{return errorResponse('SEARCH_TEMPORARILY_UNAVAILABLE',503);}
}
