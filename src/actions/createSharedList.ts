"use server"

import { PrismaClient } from "@/../generated/prisma"

import { nanoid } from "nanoid"

const prisma = new PrismaClient()

export async function createSharedList(categories: string[], ownerId: number): Promise<string> {
  const sharedList = await prisma.sharedList.create({
    data: {
      id: nanoid(13),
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
