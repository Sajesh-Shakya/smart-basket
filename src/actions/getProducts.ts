"use server"

import { PrismaClient, Product } from "@/../generated/prisma"

export interface StoreProduct {
  store: string
  categoryProducts: {
    category: string
    products: Product[]
  }[]
}

export default async function getProducts(categories: string[]): Promise<StoreProduct[]> {
  const prisma = new PrismaClient()

  const stores = await prisma.store.findMany({
    select: {
      id: true,
      name: true,
    },
  })

  return Promise.all(
    stores.map(async store => {
      // For each store, get products by category
      const categoryProducts = await Promise.all(
        categories.map(async category => {
          const products = await prisma.product.findMany({
            where: {
              storeId: store.id,
              categories: {
                some: {
                  name: category,
                },
              },
            },
            orderBy: {
              pricePerUnit: "asc",
            },
            include: {
              categories: true,
            },
          })

          return {
            category,
            products,
          }
        }),
      )

      return {
        store: store.name,
        categoryProducts: categoryProducts.filter(categoryProduct => categoryProduct.products.length > 0),
      }
    }),
  )
}
