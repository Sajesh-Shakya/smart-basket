"use server"

import { PrismaClient } from "@/../generated/prisma"

interface SaveShoppingListParams {
  name: string
  description: string
  products: string[]
  userId: number
}

export default async function saveShoppingList({
  name,
  description,
  products,
  userId,
}: SaveShoppingListParams) {
  const prisma = new PrismaClient()

  return prisma.$transaction(async (tx) => {
    // Find or create MyShoppingLists for the user
    let myShoppingLists = await tx.myShoppingLists.findUnique({
      where: { id: userId },
    })

    if (!myShoppingLists) {
      myShoppingLists = await tx.myShoppingLists.create({
        data: {
          id: userId,
        },
      })
    }
    
    // Create the shopping list
    const shoppingList = await tx.shoppingList.create({
      data: {
        name,
        description,
        myShoppingLists: {
          connect: { id: myShoppingLists.id },
        },
      },
    })
    console.log(products)

    // Create categories for each product with unique names
    for (const productName of products) {
      // Create a unique name by appending a timestamp
      const uniqueName = `${productName}_${Date.now()}`;
      
      await tx.category.create({
        data: {
          name: uniqueName,
          ShoppingList: {
            connect: { id: shoppingList.id },
          },
        },
      });
    }


    return shoppingList
  })
}
