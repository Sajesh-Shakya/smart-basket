"use client"

import { Product } from "@/../generated/prisma"
import getProducts from "@/actions/getProducts"
import writeBasket from "@/actions/writeBasket"
import JourneySteps from "@/components/journeySteps"

import ProductOption from "./productOption"

import { Button, Heading, Icon, Spinner, Stack, VStack } from "@chakra-ui/react"
import { useRouter, useSearchParams } from "next/navigation"
import React, { useEffect, useMemo, useState } from "react"
import { FaArrowRight } from "react-icons/fa"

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
        .map(item => item.trim().toLowerCase()) || [],
    [searchParams],
  )
  const router = useRouter()

  const [saving, setSaving] = useState(false)

  // List of categories and their products
  const [categoryProducts, setCategoryProducts] = useState<CategoryProducts[]>()

  // Selected product ID for each category
  const [selectedProducts, setSelectedProducts] = useState<SelectedProducts>({})

  // Fetch products for the selected categories
  useEffect(() => {
    const fetchProducts = async () => {
      setCategoryProducts(await getProducts("Aldi", categories))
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

  const saveBasket = () => {
    setSaving(true)
    const selectedProductIds = Object.values(selectedProducts)
    writeBasket(selectedProductIds, Number(localStorage.uid!))
      .then(() => {
        router.push("/buy-items")
      })
      .catch(error => {
        setSaving(false)
        console.error("Error generating shopping list:", error)
        alert("Failed to generate shopping list, check the console for details.")
      })
  }

  return (
    <VStack w="100%" align={"stretch"}>
      <JourneySteps step={2} />
      <Heading size="2xl" alignSelf={"center"}>
        Customise Your List
      </Heading>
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
          <Button
            onClick={saveBasket}
            loading={saving}
            loadingText="Saving..."
            variant="subtle"
            w={"100%"}
            size={"xl"}
            colorPalette={"blue"}
          >
            Continue
            <Icon>
              <FaArrowRight />
            </Icon>
          </Button>
        </>
      )}
    </VStack>
  )
}
