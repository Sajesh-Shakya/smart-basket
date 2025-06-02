"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

export async function getCart(uid: number) {
  const basket = await prisma.basket.findUnique({
    where: { id: uid },
    include: {
      products: {
        // products = rows in ProductBasket
        include: {
          product: true, // pull the actual Product row
        },
      },
    },
  })

  // Flatten ProductBasket[] → Product[]
  return basket?.products.map(pb => pb.product) ?? []
}
