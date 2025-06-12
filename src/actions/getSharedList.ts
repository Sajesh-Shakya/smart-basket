"use server"

import { Category, ClaimedSharedCategory, PrismaClient } from "@/../generated/prisma"
import { SharedList } from "@/../generated/prisma"

const prisma = new PrismaClient()

type SharedListWithCategories = SharedList & {
  claimedCategories: (ClaimedSharedCategory & { category: Category })[]
}

export default async function getSharedList(listId: string): Promise<SharedListWithCategories | null> {
  const sharedList = await prisma.sharedList.findUnique({
    where: { id: listId },
    include: {
      claimedCategories: {
        include: {
          category: true,
        },
      },
    },
  })
  return sharedList
}
