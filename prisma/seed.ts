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

type ProductsObject = {
  [key: string]: string[] | ProductsObject
}

const objectPaths = (object: ProductsObject, path: string[] = []): string[][] => {
  return Object.entries(object).flatMap(([key, value]) => {
    const newPath = [...path, key]
    if (Array.isArray(value)) {
      return value.map(item => [...newPath, item])
    } else if (typeof value === "object" && value !== null) {
      return objectPaths(value, newPath)
    }
    return []
  })
}

export const prisma = new PrismaClient()
async function main() {
  console.log("Seeding database...")

  const nameCategories: { name: string; categories: string[] }[] = objectPaths(products).map(path => ({
    name: path.at(-1)!,
    categories: path,
  }))

  for (const [storeName, minPrice, maxPrice] of storesRange) {
    const storeProducts = faker.helpers
      .arrayElements(nameCategories, Math.round(nameCategories.length * 0.8)) // each shop has 80% of the products
      .map(({ name, categories }) => ({
        name,
        price: faker.number.int({ min: minPrice, max: maxPrice }),
        unit: "100g",
        pricePerUnit: faker.number.int({ min: minPrice / 5, max: maxPrice / 5 }),
        categories: categories,
      }))

    await prisma.store.create({
      data: {
        name: storeName,
        latitude: faker.location.latitude(),
        longitude: faker.location.longitude(),
        products: {
          create: storeProducts.map(product => ({
            name: `${faker.company.buzzAdjective()} ${product.name}`,
            price: product.price,
            unit: product.unit,
            pricePerUnit: product.pricePerUnit,
            categories: {
              create: product.categories.map(categoryName => ({
                category: {
                  connectOrCreate: {
                    where: { name: categoryName },
                    create: { name: categoryName },
                  },
                },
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
