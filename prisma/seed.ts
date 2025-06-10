import { PrismaClient } from "../generated/prisma"

interface Product {
  name: string
  price: number // in pence
  unit: string // e.g., "100g", "1L"
  pricePerUnit: number // in pence per unit
  categories: string[] // e.g., ["Fruits", "Vegetables"]
}

// Stores with data in ./productData
const stores = [
  { name: "Aldi", latitude: 51.480247, longitude: -0.194231 },
  { name: "Tesco", latitude: 51.492867, longitude: -0.201305 },
  { name: "Waitrose", latitude: 51.494529, longitude: -0.182863 },
]

export const prisma = new PrismaClient()
async function main() {
  console.log("Seeding database...")

  for (const store of stores) {
    const { default: products }: { default: Product[] } = await import(`./productData/${store.name.toLowerCase()}.json`)

    if (!products) {
      throw new Error(`Product data for ${store.name} not found.`)
    }

    await prisma.store.create({
      data: {
        ...store,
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
