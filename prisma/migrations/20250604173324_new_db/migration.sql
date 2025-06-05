-- DropForeignKey
ALTER TABLE "Basket" DROP CONSTRAINT "Basket_myBasketsId_fkey";

-- AlterTable
ALTER TABLE "Basket" ALTER COLUMN "myBasketsId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "Basket" ADD CONSTRAINT "Basket_myBasketsId_fkey" FOREIGN KEY ("myBasketsId") REFERENCES "MyBaskets"("id") ON DELETE SET NULL ON UPDATE CASCADE;
