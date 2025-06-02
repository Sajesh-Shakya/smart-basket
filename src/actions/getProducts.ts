"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function getProducts(products: string[]) {
  const prisma = new PrismaClient()

  return Promise.all(
    products.map(async product => {
      return prisma.product.findMany({
        where: {
          name: product,
        },
        orderBy: {
          price: "asc",
        },
        include: {
          store: true,
        },
      })
    }),
  )
}
