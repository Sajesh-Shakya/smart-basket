"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()

export default async function assignCategory(sharedCategoryId: number, assignee: string | null): Promise<void> {
  try {
    await prisma.claimedSharedCategory.update({
      where: { id: sharedCategoryId },
      data: { name: assignee },
    })
  } catch (error) {
    console.error("Error assigning category:", error)
    throw new Error("Failed to assign category")
  }
}
