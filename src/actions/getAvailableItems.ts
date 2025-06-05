"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

export type CategoryWithPricePerUnit = {
  name: string
  pricePerUnit: number
  unit: string
}

/**
 * Fetches all items that can be entered into the shopping list, as well as their price per unit.
 * @returns {Promise<{name: string; pricePerUnit: number; }[]>} A promise that resolves to an array of items.
 */
export async function getAvailableItems(): Promise<{ name: string; pricePerUnit: number; unit: string }[]> {
  const items = await prisma.category.findMany({
    select: {
      name: true,
      // take the product with the lowest price per unit
      products: {
        orderBy: {
          product: {
            pricePerUnit: "asc",
          },
        },
        take: 1,
        select: {
          product: {
            select: {
              pricePerUnit: true,
              unit: true,
            },
          },
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  })

  return items.map(item => ({
    name: item.name,
    pricePerUnit: item.products[0]?.product.pricePerUnit,
    unit: item.products[0]?.product.unit,
  }))
}
