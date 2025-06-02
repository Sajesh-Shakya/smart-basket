"use server"

import { PrismaClient } from "prisma-client-05cc585fe1da6a978a6cfa030b5dca6fea2e4f3bfbced101c19f0948b97a945f"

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
