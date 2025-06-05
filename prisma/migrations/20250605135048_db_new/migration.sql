/*
  Warnings:

  - You are about to drop the column `myBasketsId` on the `Basket` table. All the data in the column will be lost.
  - You are about to drop the `MyBaskets` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Basket" DROP CONSTRAINT "Basket_myBasketsId_fkey";

-- AlterTable
ALTER TABLE "Basket" DROP COLUMN "myBasketsId";

-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "shoppingListId" INTEGER;

-- DropTable
DROP TABLE "MyBaskets";

-- CreateTable
CREATE TABLE "MyShoppingLists" (
    "id" SERIAL NOT NULL,

    CONSTRAINT "MyShoppingLists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShoppingList" (
    "id" SERIAL NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT,
    "description" TEXT,
    "myShoppingListsId" INTEGER,

    CONSTRAINT "ShoppingList_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "ShoppingList" ADD CONSTRAINT "ShoppingList_myShoppingListsId_fkey" FOREIGN KEY ("myShoppingListsId") REFERENCES "MyShoppingLists"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Category" ADD CONSTRAINT "Category_shoppingListId_fkey" FOREIGN KEY ("shoppingListId") REFERENCES "ShoppingList"("id") ON DELETE SET NULL ON UPDATE CASCADE;
