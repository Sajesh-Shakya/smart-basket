"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function createBasket(
  uid: number,
  name: string,
  description: string | null,
  productIds: number[] = [],
) {
  const prisma = new PrismaClient()

  try {
    const basket = await prisma.$transaction(async tx => {
      // Check if MyBaskets record exists, create if not
      const myBaskets = await tx.myBaskets.findUnique({
        where: { id: uid },
      })

      if (!myBaskets) {
        await tx.myBaskets.create({
          data: { id: uid },
        })
      }

      // Create the basket
      const newBasket = await tx.basket.create({
        data: {
          name,
          description,
          myBasketsId: uid,
        },
      })

      // Add products to the basket if any
      if (productIds.length > 0) {
        await tx.productBasket.createMany({
          data: productIds.map(productId => ({
            productId,
            basketId: newBasket.id,
          })),
          skipDuplicates: true,
        })
      }

      return newBasket
    })

    return basket
  } catch (error) {
    console.error("Error creating basket:", error)
    throw new Error("Failed to create basket")
  } finally {
    await prisma.$disconnect()
  }
}
