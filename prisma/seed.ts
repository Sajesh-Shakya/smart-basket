import { PrismaClient } from "../generated/prisma"
import { faker } from "@faker-js/faker"

interface Product {
  name: string
  price: number // in pence
  unit: string // e.g., "100g", "1L"
  pricePerUnit: number // in pence per unit
  categories: string[] // e.g., ["Fruits", "Vegetables"]
}

// Stores with data in ./productData
const stores = ["Aldi", "Tesco", "Waitrose"]

export const prisma = new PrismaClient()
async function main() {
  console.log("Seeding database...")

  for (const store of stores) {
    const { default: products }: { default: Product[] } = await import(`./productData/${store.toLowerCase()}.json`)

    if (!products) {
      throw new Error(`Product data for ${store} not found.`)
    }

    await prisma.store.create({
      data: {
        name: store,
        latitude: faker.location.latitude(),
        longitude: faker.location.longitude(),
        products: {
          create: products.map((product: Product) => ({
            ...product,
            categories: {
              connectOrCreate: product.categories.map(categoryName => ({
                where: { name: categoryName },
                create: { name: categoryName },
              })),
            },
          })),
        },
      },
    })
  }

  console.log("Database seeded successfully.")
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async e => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
