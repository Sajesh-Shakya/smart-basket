'use server'

import { PrismaClient } from "@/../generated/prisma"
const prisma = new PrismaClient();

export default async function createShoppingList(
  uid: number,
  name: string,
  description: string | null,
  categories: string[]
) {
  try {
    // First get or create MyShoppingLists for the user
    let myShoppingLists = await prisma.myShoppingLists.findFirst({
      where: { id: uid }
    });

    if (!myShoppingLists) {
      myShoppingLists = await prisma.myShoppingLists.create({
        data: { id: uid }
      });
    }

    // Create the shopping list with categories
    const shoppingList = await prisma.shoppingList.create({
      data: {
        name,
        description,
        myShoppingLists: {
          connect: { id: myShoppingLists.id }
        },
        categories: {
          connect: categories.map(cat => ({ name: cat }))
        }
      }
    });

    return shoppingList;
  } catch (error) {
    console.error('Error creating shopping list:', error);
    throw error;
  }
}
