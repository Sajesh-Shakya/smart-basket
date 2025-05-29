import { PrismaClient } from "../generated/prisma"

const prisma = new PrismaClient()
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
            price: 1.2,
          },
          {
            name: "bread",
            price: 1.5,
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
            price: 1.1,
          },
          {
            name: "bread",
            price: 1,
          },
        ],
      },
    },
  })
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
