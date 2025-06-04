"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

/**
 * Fetches all items that can be entered into the shopping list.
 * @returns {Promise<Array<{ name: string }>>} A promise that resolves to an array of items.
 */
export async function getAvailableItems() {
  const items = await prisma.product.findMany({
    select: {
      name: true,
    },
    distinct: ["name"], // Ensures each name is selected only once
    orderBy: {
      name: "asc",
    },
  })

  return items.map(item => item.name)
}
