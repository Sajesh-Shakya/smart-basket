/*
  Warnings:

  - The primary key for the `SharedList` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- DropForeignKey
ALTER TABLE "ClaimedSharedCategory" DROP CONSTRAINT "ClaimedSharedCategory_sharedListId_fkey";

-- AlterTable
ALTER TABLE "ClaimedSharedCategory" ALTER COLUMN "sharedListId" SET DATA TYPE TEXT;

-- AlterTable
ALTER TABLE "SharedList" DROP CONSTRAINT "SharedList_pkey",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "SharedList_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "SharedList_id_seq";

-- AddForeignKey
ALTER TABLE "ClaimedSharedCategory" ADD CONSTRAINT "ClaimedSharedCategory_sharedListId_fkey" FOREIGN KEY ("sharedListId") REFERENCES "SharedList"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
