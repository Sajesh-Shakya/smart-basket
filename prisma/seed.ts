import { PrismaClient } from "../generated/prisma"

export const prisma = new PrismaClient()
async function main() {
  await prisma.store.create({
    data: {
      name: "Waitrose",
      latitude: 51.5074,
      longitude: -0.1278,
      products: {
        create: [
          {
            name: "apples",
            price: 120,
          },
          {
            name: "bread",
            price: 150,
          },
        ],
      },
    },
  })

  await prisma.store.create({
    data: {
      name: "Tesco",
      latitude: 51.5074,
      longitude: -0.1278,
      products: {
        create: [
          {
            name: "bananas",
            price: 110,
          },
          {
            name: "bread",
            price: 100,
          },
        ],
      },
    },
  })

  await prisma.store.create({
    data: {
      name: "Sainsbury's",
      latitude: 51.5074,
      longitude: -0.1278,
      products: {
        create: [
          {
            name: "oranges",
            price: 140,
          },
          {
            name: "bread",
            price: 105,
          },
        ],
      },
    },
  })

  // model Basket {
  //   id        Int      @id @default(autoincrement())
  //   createdAt DateTime @default(now())

  //   productId Int
  //   products  ProductBasket[]
  // }
  // write a seed script to create a basket
  await prisma.basket.create({
    data: {
      productId: 1, // Required field for the Basket model
      products: {
        create: [
          {
            productId: 1, // Assuming the product ID for apples is 1
          },
          {
            productId: 2, // Assuming the product ID for bread is 2
          },
        ],
      },
    },
  })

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
