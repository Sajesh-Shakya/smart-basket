"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function writeBasket(productIds: number[], uid: number) {
  const prisma = new PrismaClient()

  await prisma.$transaction(async tx => {
    // Create the basket first
    const basket = await tx.basket.create({
      data: {
        id: uid,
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
