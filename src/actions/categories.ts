"use server"

import { PrismaClient } from "@/../generated/prisma"

const prisma = new PrismaClient()
interface CategoryItem {
  name: string
}

export async function getAllCategories(): Promise<string[]> {
  try {
    const categories = await prisma.category.findMany({
      select: {
        name: true,
      },
      orderBy: {
        name: "asc",
      },
    })

    // Map the results to match the expected format
    return categories.map((item: CategoryItem) => item.name)
  } catch (error) {
    console.error("Error fetching categories:", error)
    throw new Error("Failed to fetch categories")
  }
}
