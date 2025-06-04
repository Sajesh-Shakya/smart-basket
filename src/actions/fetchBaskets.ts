"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

export default async function fetchBaskets(uid: number) {
  try {
    const baskets = await prisma.basket.findMany({
      where: {
        myBasketsId: uid,
      },
      include: {
        products: {
          include: {
            product: {
              include: {
                store: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return baskets
  } catch (error) {
    console.error("Error fetching baskets:", error)
    throw new Error("Failed to fetch baskets")
  } finally {
    await prisma.$disconnect()
  }
}
