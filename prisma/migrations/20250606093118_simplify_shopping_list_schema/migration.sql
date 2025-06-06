/*
  Warnings:

  - You are about to drop the column `myShoppingListsId` on the `ShoppingList` table. All the data in the column will be lost.
  - You are about to drop the `MyShoppingLists` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "ShoppingList" DROP CONSTRAINT "ShoppingList_myShoppingListsId_fkey";

-- AlterTable
ALTER TABLE "ShoppingList" DROP COLUMN "myShoppingListsId",
ADD COLUMN     "userId" INTEGER;

-- DropTable
DROP TABLE "MyShoppingLists";
