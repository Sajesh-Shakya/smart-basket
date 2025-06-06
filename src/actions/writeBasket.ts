"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function writeBasket(productIds: number[], uid: number) {
  const prisma = new PrismaClient()

  await prisma.$transaction(async tx => {
    // Create the basket first
    await tx.basket.create({
      data: {
        id: uid,
        products: {
          connect: productIds.map(id => ({ id })),
        },
      },
    })
  })
}
