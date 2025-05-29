"use server"

import { PrismaClient, Product } from "@/../generated/prisma"

export default async function getProducts(products: string[]): Promise<(Product | null)[]> {
  const prisma = new PrismaClient()

  return Promise.all(
    products.map(async product => {
      return prisma.product.findFirst({
        where: {
          name: product,
        },
        orderBy: {
          price: "asc",
        },
      })
    }),
  )
}
