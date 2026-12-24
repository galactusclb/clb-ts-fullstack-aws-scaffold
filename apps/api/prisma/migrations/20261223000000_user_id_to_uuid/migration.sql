-- Converts user ids from TEXT to native UUID.
-- On a database that still holds cuid ids this fails and rolls back, changing nothing.
BEGIN;

ALTER TABLE "Post" DROP CONSTRAINT "Post_authorId_fkey";

ALTER TABLE "User" ALTER COLUMN "id" SET DATA TYPE UUID USING "id"::uuid;

ALTER TABLE "Post" ALTER COLUMN "authorId" SET DATA TYPE UUID USING "authorId"::uuid;

ALTER TABLE "Post" ADD CONSTRAINT "Post_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

COMMIT;
