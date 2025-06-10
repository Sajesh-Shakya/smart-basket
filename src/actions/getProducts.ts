"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function getProducts(categories: string[]) {
  const prisma = new PrismaClient()

  return Promise.all(
    categories.map(async category => {
      const products = await prisma.category.findUnique({
        where: {
          name: category,
        },
        include: {
          products: {
            include: {
              store: {
                select: {
                  name: true,
                },
              },
            },
            orderBy: {
              pricePerUnit: "asc",
            },
          },
        },
      })
      return {
        category,
        products: products?.products || [],
      }
    }),
  )
}
