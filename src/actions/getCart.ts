"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

export async function getCart(uid: number) {
  const basket = await prisma.basket.findUnique({
    where: { id: uid },
    include: {
      products: true,
    },
  })

  // Flatten ProductBasket[] → Product[]
  return basket?.products || []
}
