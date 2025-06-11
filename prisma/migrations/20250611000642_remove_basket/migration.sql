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
