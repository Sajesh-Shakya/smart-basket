-- CreateTable
CREATE TABLE "_BasketToCategory" (
    "A" INTEGER NOT NULL,
    "B" INTEGER NOT NULL,

    CONSTRAINT "_BasketToCategory_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE INDEX "_BasketToCategory_B_index" ON "_BasketToCategory"("B");

-- AddForeignKey
ALTER TABLE "_BasketToCategory" ADD CONSTRAINT "_BasketToCategory_A_fkey" FOREIGN KEY ("A") REFERENCES "Basket"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_BasketToCategory" ADD CONSTRAINT "_BasketToCategory_B_fkey" FOREIGN KEY ("B") REFERENCES "Category"("id") ON DELETE CASCADE ON UPDATE CASCADE;
