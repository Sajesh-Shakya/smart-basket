"use server"

import { PrismaClient } from "prisma-client-05cc585fe1da6a978a6cfa030b5dca6fea2e4f3bfbced101c19f0948b97a945f"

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
