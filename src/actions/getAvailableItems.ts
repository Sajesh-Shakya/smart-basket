"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

/**
 * Fetches all items that can be entered into the shopping list.
 * @returns {Promise<Array<string>>} A promise that resolves to an array of items.
 */
export async function getAvailableItems(): Promise<Array<string>> {
  const items = await prisma.category.findMany({
    select: {
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  })

  return items.map(item => item.name)
}
