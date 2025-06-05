"use server"

import { PrismaClient } from "@/../generated/prisma"

export default async function writeShoppingList(categoryIds: number[], uid: number) {
  if (!uid) {
    throw new Error("No user ID provided")
  }

  const prisma = new PrismaClient()

  await prisma.$transaction(async tx => {
    // Check if MyShoppingLists record exists
    const myShoppingLists = await tx.myShoppingLists.findUnique({
      where: { id: uid },
    })

    // If it doesn't exist, create it
    if (!myShoppingLists) {
      await tx.myShoppingLists.create({
        data: { id: uid },
      })
    }

    // Get categories by their IDs
    const categories = await tx.category.findMany({
      where: {
        id: {
          in: categoryIds
        }
      }
    })

    // Create the shopping list with the MyShoppingLists reference
    await tx.shoppingList.create({
      data: {
        myShoppingListsId: uid,
        name: `Shopping List for user ${uid}`,
        categories: {
          connect: categories.map(category => ({ id: category.id }))
        },
      },
    })
  })
}
