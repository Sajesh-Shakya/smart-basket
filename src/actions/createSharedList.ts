"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

export async function createSharedList(categories: string[], ownerId: number): Promise<number> {
  const sharedList = await prisma.sharedList.create({
    data: {
      ownerId: ownerId,
      claimedCategories: {
        create: categories.map(category => ({
          category: { connect: { name: category } },
        })),
      },
    },
  })
  return sharedList.id
}
