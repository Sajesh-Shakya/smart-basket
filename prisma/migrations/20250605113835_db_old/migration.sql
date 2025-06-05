/*
  Warnings:

  - You are about to drop the `_BasketToCategory` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_BasketToCategory" DROP CONSTRAINT "_BasketToCategory_A_fkey";

-- DropForeignKey
ALTER TABLE "_BasketToCategory" DROP CONSTRAINT "_BasketToCategory_B_fkey";

-- DropTable
DROP TABLE "_BasketToCategory";
