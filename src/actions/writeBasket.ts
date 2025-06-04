"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function writeBasket(productIds: number[], uid: number) {
  const prisma = new PrismaClient()

  await prisma.$transaction(async tx => {
    // Check if MyBaskets record exists
    const myBaskets = await tx.myBaskets.findUnique({
      where: { id: uid },
    })

    // If it doesn't exist, create it
    if (!myBaskets) {
      await tx.myBaskets.create({
        data: { id: uid },
      })
    }

    // Create the basket with the MyBaskets reference
    const basket = await tx.basket.create({
      data: {
        id: uid,
        name: `Basket for user ${uid}`,
        myBasketsId: uid,
      },
    })

    // Create the productBasket entries using the basket id
    await tx.productBasket.createMany({
      data: productIds.map(id => ({
        productId: id,
        basketId: basket.id,
      })),
    })
  })
}
