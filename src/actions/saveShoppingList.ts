"use server"

import { PrismaClient } from "@/../generated/prisma"

interface SaveShoppingListParams {
  name: string
  description: string
  products: string[]
  userId: number
}

export default async function saveShoppingList({ name, description, products, userId }: SaveShoppingListParams) {
  const prisma = new PrismaClient()

  return prisma.$transaction(async tx => {
    // Create the shopping list
    const shoppingList = await tx.shoppingList.create({
      data: {
        name,
        description,
        userId,
        categories: {
          connect: products.map(product => ({ name: product })),
        },
      },
    })
    console.log(products)

    return shoppingList
  })
}
