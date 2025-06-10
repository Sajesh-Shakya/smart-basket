"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function getProducts(storeName: string, categories: string[]) {
  const prisma = new PrismaClient()

  return Promise.all(
    categories.map(async category => {
      const products = await prisma.product.findMany({
        where: {
          store: {
            name: storeName,
          },
          categories: {
            some: {
              name: category,
            },
          },
        },
        include: {
          store: true,
        },
      })
      return {
        category,
        products: products.map(product => ({
          ...product,
          store: {
            name: product.store.name,
          },
        })),
      }
    }),
  )
}
