"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

export default async function getShoppingLists(userId: number) {
  try {
    const userLists = await prisma.myShoppingLists.findUnique({
      where: { id: userId },
      include: {
        shoppingLists: {
          include: {
            categories: {
              select: {
                id: true,
                name: true,
                shoppingListId: true,
              },
              orderBy: {
                name: 'asc',
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    })

    return userLists?.shoppingLists || []
  } catch (error) {
    console.error('Error fetching shopping lists:', error)
    throw new Error('Failed to fetch shopping lists')
  }
}
