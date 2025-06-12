/*
  Warnings:

  - You are about to drop the `Basket` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_BasketToProduct` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_BasketToProduct" DROP CONSTRAINT "_BasketToProduct_A_fkey";

-- DropForeignKey
ALTER TABLE "_BasketToProduct" DROP CONSTRAINT "_BasketToProduct_B_fkey";

-- DropTable
DROP TABLE "Basket";

-- DropTable
DROP TABLE "_BasketToProduct";

-- CreateTable
CREATE TABLE "ClaimedSharedCategory" (
    "id" SERIAL NOT NULL,
    "categoryId" INTEGER NOT NULL,
    "name" TEXT,
    "sharedListId" INTEGER NOT NULL,

    CONSTRAINT "ClaimedSharedCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SharedList" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ownerId" INTEGER NOT NULL,

    CONSTRAINT "SharedList_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ClaimedSharedCategory" ADD CONSTRAINT "ClaimedSharedCategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClaimedSharedCategory" ADD CONSTRAINT "ClaimedSharedCategory_sharedListId_fkey" FOREIGN KEY ("sharedListId") REFERENCES "SharedList"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
