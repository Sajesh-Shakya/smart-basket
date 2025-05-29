"use client"

import { Product, Store } from "@/../generated/prisma"
import getProducts from "@/app/actions/getProducts"
import writeBasket from "@/app/actions/writeBasket"

import ProductOption from "./productOption"

import { Alert, Button, Heading, Spinner, Stack, VStack } from "@chakra-ui/react"
import { useSearchParams } from "next/navigation"
import { useRouter } from "next/navigation"
import React, { Suspense, useEffect, useMemo, useState } from "react"

export type ProductWithStore = Product & {
  store: Store
}

export type SelectedProducts = {
  [key: string]: number
}

export default function ShoppingList() {
  const searchParams = useSearchParams()
  const productNames = useMemo(() => searchParams.get("products")?.split(",") || [], [searchParams])
  const router = useRouter()

  const [saving, setSaving] = useState(false)

  const [products, setProducts] = useState<ProductWithStore[][]>()

  const [selectedProducts, setSelectedProducts] = useState<SelectedProducts>({})

  useEffect(() => {
    const fetchProducts = async () => {
      const products = await getProducts(productNames)
      setProducts(products)
    }
    fetchProducts()
  }, [productNames])

  useEffect(() => {
    // select the first item in each product group by default
    if (products && products.length > 0) {
      const initialSelection: SelectedProducts = {}
      products.forEach(productGroup => {
        if (productGroup.length > 0) {
          initialSelection[productGroup[0].name] = productGroup[0].id
        }
      })
      setSelectedProducts(initialSelection)
    }
  }, [products])

  const selectProduct = (name: string, id: number) => {
    setSelectedProducts(prev => ({ ...prev, [name]: id }))
  }

  const saveBasket = () => {
    setSaving(true)
    const selectedProductIds = Object.values(selectedProducts)
    writeBasket(selectedProductIds)
      .then(() => {
        router.push("/list-view")
      })
      .catch(error => {
        setSaving(false)
        console.error("Error generating shopping list:", error)
        alert("Failed to generate shopping list, check the console for details.")
      })
  }

  return (
    <Suspense>
      {" "}
      {/* Suspense is used for useSearchParams */}
      <VStack width={"100%"}>
        <Heading size="2xl">Your Optimal Shopping List</Heading>
        {!products ? (
          <Spinner />
        ) : (
          <>
            {products.some(productGroup => productGroup.length === 0) && (
              <Alert.Root status="error">
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title>Some items could not be found</Alert.Title>
                  <Alert.Description>
                    The following products were not found in any store:{" "}
                    {productNames
                      .filter((name, i) => !products || products[i].length === 0)
                      .map(name => `"${name}"`)
                      .join(", ")}
                  </Alert.Description>
                </Alert.Content>
              </Alert.Root>
            )}
            <Stack direction={"column"} width={"100%"}>
              {products
                ?.filter(products => products.length > 0)
                .map((products, index) => (
                  <ProductOption
                    key={index}
                    products={products}
                    selectedProducts={selectedProducts}
                    selectProduct={selectProduct}
                  />
                ))}
            </Stack>
            <Button loading={saving} loadingText="Saving..." size={"2xl"} onClick={saveBasket}>
              Generate Journey
            </Button>
          </>
        )}
      </VStack>
    </Suspense>
  )
}
