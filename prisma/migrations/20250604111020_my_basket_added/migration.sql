/*
  Warnings:

  - Added the required column `myBasketId` to the `ProductBasket` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "ProductBasket" ADD COLUMN     "myBasketId" INTEGER NOT NULL;

-- CreateTable
CREATE TABLE "MyBasket" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "MyBasket_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ProductBasket" ADD CONSTRAINT "ProductBasket_myBasketId_fkey" FOREIGN KEY ("myBasketId") REFERENCES "MyBasket"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
