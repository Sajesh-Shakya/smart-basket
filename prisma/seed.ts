import products from "./products.json"

import { PrismaClient } from "../generated/prisma"
import { faker } from "@faker-js/faker"

// [storeName, minPrice, maxPrice]
const storesRange: [string, number, number][] = [
  ["waitrose", 5_00, 10_00],
  ["tesco", 3_00, 8_00],
  ["sainsbury's", 4_00, 9_00],
  ["asda", 2_50, 7_50],
  ["aldi", 1_50, 6_50],
  ["morrisons", 2_00, 7_00],
  ["co-op", 2_20, 6_20],
  ["lidl", 1_80, 5_80],
]

export const prisma = new PrismaClient()
async function main() {
  for (const [storeName, minPrice, maxPrice] of storesRange) {
    const storeProducts = faker.helpers
      .arrayElements(products, Math.round(products.length * 0.8)) // each shop has 80% of the products
      .map(product => ({
        name: product,
        price: faker.number.int({ min: minPrice, max: maxPrice }),
      }))

    await prisma.store.create({
      data: {
        name: storeName,
        latitude: faker.location.latitude(),
        longitude: faker.location.longitude(),
        products: {
          create: storeProducts,
        },
      },
    })
  }

  // model Basket {
  //   id        Int      @id @default(autoincrement())
  //   createdAt DateTime @default(now())

  //   productId Int
  //   products  ProductBasket[]
  // }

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
