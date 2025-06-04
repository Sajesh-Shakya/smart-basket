"use server"

import { PrismaClient, Store } from "@/../generated/prisma"

const prisma = new PrismaClient()

/* * Represents products grouped by store.
 * @property store - The store information.
 * @property products - An array of products belonging to the store.
 */
export type ProductsByStore = {
  store: Store
  products: Array<{
    id: number
    name: string
    price: number
    createdAt: Date
    storeId: number
  }>
}

/** * Fetches the cart for a given user ID and groups products by store.
 * @param uid - The user ID (basket ID).
 * @returns A promise that resolves to an array of products grouped by store.
 */
export async function getCartByStore(uid: number): Promise<ProductsByStore[]> {
  const basket = await prisma.basket.findUnique({
    where: { id: uid },
    include: {
      products: {
        include: {
          product: {
            include: {
              store: true, // Include store info
            },
          },
        },
      },
    },
  })

  // Group products by store
  const productsByStore: Record<number, ProductsByStore> = {}

  // Iterate through products in the basket and group them by store
  basket?.products.forEach(pb => {
    const { product } = pb
    const { store } = product

    // If the store is not already in the record, initialize it
    if (!productsByStore[store.id]) {
      productsByStore[store.id] = {
        store,
        products: [],
      }
    }

    // Add the product to the corresponding store
    productsByStore[store.id].products.push(product)
  })

  // Convert record to array
  return Object.values(productsByStore)
}
