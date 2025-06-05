"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function getProducts(categories: string[]) {
  const prisma = new PrismaClient()

  return Promise.all(
    categories.map(async category => {
      return {
        category,
        products: await prisma.product.findMany({
          where: {
            categories: {
              some: {
                category: {
                  name: {
                    equals: category,
                  },
                },
              },
            },
          },
          orderBy: {
            pricePerUnit: "asc",
          },
          include: {
            store: {
              select: {
                name: true,
              },
            },
          },
        }),
      }
    }),
  )
}
