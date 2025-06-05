-- AlterTable
ALTER TABLE "Category" ADD COLUMN     "shoppingListId" INTEGER;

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
