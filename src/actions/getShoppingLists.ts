"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

export default async function getShoppingLists(userId: number) {
  try {
    const userLists = await prisma.shoppingList.findMany({
      where: { userId: userId },
      include: {
        categories: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    })

    return userLists || []
  } catch (error) {
    console.error("Error fetching shopping lists:", error)
    throw new Error("Failed to fetch shopping lists")
  }
}
