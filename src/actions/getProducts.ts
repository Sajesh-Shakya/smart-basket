"use server"

import { PrismaClient } from "prisma-client-05cc585fe1da6a978a6cfa030b5dca6fea2e4f3bfbced101c19f0948b97a945f"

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
