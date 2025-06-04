"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function getProducts(categories: string[]) {
  const prisma = new PrismaClient()

  return Promise.all(
    categories.map(async category => {
      return prisma.product.findMany({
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
          price: "asc",
        },
        include: {
          store: true,
        },
      })
    }),
  )
}
