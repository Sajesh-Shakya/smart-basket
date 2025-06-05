import { PrismaClient } from "@/../generated/prisma"
import { NextRequest, NextResponse } from "next/server"

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const names = searchParams.get('names')?.split(',') || []

  if (names.length === 0) {
    return NextResponse.json([])
  }

  const categories = await prisma.category.findMany({
    where: {
      name: {
        in: names
      }
    }
  })

  return NextResponse.json(categories)
}
