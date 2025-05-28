"use server"

import { PrismaClient } from "../../generated/prisma"
import { revalidatePath } from "next/cache"

const prisma = new PrismaClient()

export const createItem = async (name: string, price: number) => {
  await prisma.item.create({
    data: {
      name,
      price,
    },
  })

  revalidatePath("/")
}

export const getItems = async () => prisma.item.findMany()
