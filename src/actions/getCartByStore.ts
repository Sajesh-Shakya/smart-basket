"use server"

import { PrismaClient, Store } from "@/../generated/prisma"
import { SelectedProducts } from "@/app/customise-list/page"

const prisma = new PrismaClient()

/* * Represents products grouped by store.
 * @property store - The store information.
 * @property products - An array of products belonging to the store.
 */
export type ProductsByStore = {
  store: Store
  products: {
    name: string
    price: number
    quantity: number
    id: number
  }[]
}

/** * Fetches the cart for a given user ID and groups products by store.
 * @returns A promise that resolves to an array of products grouped by store.
 */
export async function getCartByStore(selectedProducts: SelectedProducts): Promise<ProductsByStore[]> {
  // fetch the products from the db
  const fetchedProducts = await prisma.product.findMany({
    where: {
      id: {
        in: Object.values(selectedProducts).map(p => p.id), // Convert keys to numbers
      },
    },
    include: {
      store: true, // Include store information
    },
  })

  // Map fetched products to the expected format
  const basket = {
    products: fetchedProducts.map(product => ({
      ...product,
      quantity: Object.values(selectedProducts).find(p => p.id === product.id)?.quantity || 1,
    })),
  }

  // Group products by store
  const productsByStore: Record<number, ProductsByStore> = {}

  // Iterate through products in the basket and group them by store
  basket?.products.forEach(product => {
    const { store } = product

    // If the store is not already in the record, initialize it
    if (!productsByStore[store.id]) {
      productsByStore[store.id] = {
        store,
        products: [],
      }
    }

    // Add the product to the corresponding store
    productsByStore[store.id].products.push({
      name: product.name,
      id: product.id,
      price: product.pricePerUnit, // Assuming pricePerUnit is the price of the product
      quantity: product.quantity || 1, // Default to 1 if quantity is not specified
    })
  })

  // Convert record to array
  return Object.values(productsByStore)
}
