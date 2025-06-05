"use client"

import { Product } from "@/../generated/prisma"
import getProducts from "@/actions/getProducts"
import { getUid } from "@/utils/uid"
import writeShoppingList from "@/actions/writeShoppingList"
import ProductOption from "./productOption"

import { Button, Heading, Spinner, Stack, VStack } from "@chakra-ui/react"
import { useRouter, useSearchParams } from "next/navigation"
import React, { useEffect, useMemo, useState } from "react"

export type ProductWithStoreName = Product & {
  store: {
    name: string
  }
}

type CategoryProducts = {
  category: string
  products: ProductWithStoreName[]
}

type SelectedProducts = {
  [key: string]: number
}

export default function ShoppingList() {
  const searchParams = useSearchParams()
  const categories = useMemo(
    () =>
      searchParams
        .get("products")
        ?.split(",")
        .map(item => decodeURIComponent(item).trim()) || [],
    [searchParams],
  )
  const router = useRouter()

  const [saving, setSaving] = useState(false)
  const [categoryProducts, setCategoryProducts] = useState<CategoryProducts[]>()
  const [selectedProducts, setSelectedProducts] = useState<SelectedProducts>({})

  // Fetch products for the selected categories
  useEffect(() => {
    const fetchProducts = async () => {
      if (categories.length > 0) {
        setCategoryProducts(await getProducts(categories))
      }
    }
    fetchProducts()
  }, [categories])

  useEffect(() => {
    // select the first item in each product group by default
    if (categoryProducts && categoryProducts.length > 0) {
      const initialSelection: SelectedProducts = {}
      categoryProducts.forEach(({ category, products }) => {
        if (products.length > 0) {
          initialSelection[category] = products[0].id
        }
      })
      setSelectedProducts(initialSelection)
    }
  }, [categoryProducts])

  const selectProduct = (category: string, id: number) => {
    setSelectedProducts(prev => ({ ...prev, [category]: id }))
  }

  const saveBasket = async () => {
    setSaving(true)
    const uid = getUid()
    if (!uid) {
      alert("No user ID found. Please try again.")
      setSaving(false)
      return
    }

    const selectedProductIds = Object.values(selectedProducts)
    try {
      await writeShoppingList(selectedProductIds, uid)
      router.push("/list-view")
    } catch (error) {
      console.error("Error generating shopping list:", error)
      alert("Failed to generate shopping list, check the console for details.")
      setSaving(false)
    }
  }

  return (
    <VStack width={"100%"}>
      <Heading size="2xl">Your Optimal Shopping List</Heading>
      {!categoryProducts ? (
        <Spinner />
      ) : (
        <>
          <Stack direction={"column"} width={"100%"}>
            {categoryProducts
              ?.filter(({ products }) => products.length > 0)
              .map(({ category, products }, index) => (
                <ProductOption
                  key={index}
                  category={category}
                  products={products}
                  handleSelect={id => selectProduct(category, id)}
                  selectedProductID={selectedProducts[category]}
                />
              ))}
          </Stack>
          <Button loading={saving} loadingText="Saving..." size={"2xl"} onClick={saveBasket}>
            Generate Journey
          </Button>
        </>
      )}
    </VStack>
  )
}
