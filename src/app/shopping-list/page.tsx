"use client"

import { Product } from "@/../generated/prisma"
import getProducts from "@/app/actions/getProducts"

import { Box } from "@chakra-ui/react"
import { useSearchParams } from "next/navigation"
import { useEffect, useMemo, useState } from "react"

export default function ShoppingList() {
  const searchParams = useSearchParams()
  const productNames = useMemo(() => searchParams.get("products")?.split(",") || [], [searchParams])

  const [products, setProducts] = useState<(Product | null)[]>()

  useEffect(() => {
    const fetchProducts = async () => {
      const products = await getProducts(productNames)
      setProducts(products)
    }
    fetchProducts()
  }, [productNames])

  return (
    <Box>
      {products
        ?.map(product => {
          return product === null ? "no product found" : product.storeId
        })
        .join(", ")}
    </Box>
  )
}
