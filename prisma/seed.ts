import { PrismaClient } from "../generated/prisma"

const prisma = new PrismaClient()
async function main() {
  const milk = await prisma.item.create({
    data: {
      name: "Milk",
      price: 2.5,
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
