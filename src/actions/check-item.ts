"use server"

import { PrismaClient } from "../../generated/prisma"

const prisma = new PrismaClient()

export async function validateItemExists(itemName: string): Promise<{ exists: boolean }> {
  // Normalize the item name to improve matching
  const normalizedName = itemName.trim().toLowerCase()

  if (!normalizedName) {
    return { exists: false }
  }

  try {
    console.log("Validating item:", normalizedName)
    // Check if at least one product exists with this name
    const productExists = await prisma.product.findFirst({
      where: {
        name: {
          equals: normalizedName,
          mode: "insensitive", // Case-insensitive comparison
        },
      },
      select: { id: true }, // Only fetch the ID for efficiency
    })

    return { exists: !!productExists }
  } catch (error) {
    console.error("Error validating item:", error)
    return { exists: true } // Fail safe - assume it exists if there's a DB error
  }
}
