/*
  Warnings:

  - You are about to drop the column `myBasketId` on the `ProductBasket` table. All the data in the column will be lost.
  - You are about to drop the `MyBasket` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `myBasketsId` to the `Basket` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "ProductBasket" DROP CONSTRAINT "ProductBasket_myBasketId_fkey";

-- AlterTable
ALTER TABLE "Basket" ADD COLUMN     "description" TEXT,
ADD COLUMN     "myBasketsId" INTEGER NOT NULL,
ADD COLUMN     "name" TEXT;

-- AlterTable
ALTER TABLE "ProductBasket" DROP COLUMN "myBasketId";

-- DropTable
DROP TABLE "MyBasket";

-- CreateTable
CREATE TABLE "MyBaskets" (
    "id" SERIAL NOT NULL,

    CONSTRAINT "MyBaskets_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Basket" ADD CONSTRAINT "Basket_myBasketsId_fkey" FOREIGN KEY ("myBasketsId") REFERENCES "MyBaskets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
