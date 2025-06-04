"use client"

import createBasket from "@/actions/createBasket"
import getProducts from "@/actions/getProducts"
import { getUid } from "@/utils/uid"

import { Box, Button, Heading, Input, Text, Textarea } from "@chakra-ui/react"
import { useRouter, useSearchParams } from "next/navigation"
import React, { useCallback, useEffect, useState } from "react"

interface Product {
  id: number
  name: string
  price: number
  store: {
    name: string
  } | null
}

export default function CreateBasket() {
  const router = useRouter()
  const [basketName, setBasketName] = useState("")
  const [description, setDescription] = useState("")

  const searchParams = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [selectedProducts, setSelectedProducts] = useState<Record<string, boolean>>({})

  const fetchProducts = useCallback(async () => {
    const namesParam = searchParams.get("products")
    if (!namesParam) return

    const names = namesParam.split(",").filter(Boolean)
    if (names.length === 0) return

    try {
      // Use the getProducts action to fetch products
      const productsData = await getProducts(names)
      // Flatten the array of product arrays into a single array
      const flattenedProducts = productsData.flat()
      setProducts(flattenedProducts)

      // Initialize all products as selected by default
      const initialSelected = flattenedProducts.reduce((acc: Record<string, boolean>, product: Product) => {
        acc[product.id] = true
        return acc
      }, {})
      setSelectedProducts(initialSelected)
    } catch (error) {
      console.error("Error fetching products:", error)
      // Fallback to basic product list if there's an error
      setProducts(
        names.map(name => ({
          id: Math.random(),
          name,
          price: 0,
          store: null,
        })),
      )
    }
  }, [searchParams, setProducts, setSelectedProducts])

  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!basketName.trim()) {
      return
    }

    try {
      const uid = getUid()
      if (!uid) {
        return
      }

      // Extract IDs of selected products
      const productIds = products.filter(product => selectedProducts[product.id]).map(product => product.id)

      console.log("Creating basket with:", {
        uid,
        basketName,
        description: description || null,
        productIds,
        products,
      })

      // If createBasket succeeds, it returns the basket object
      // If it fails, it will throw an error
      const basket = await createBasket(uid, basketName, description || null, productIds)
      console.log("Basket created successfully:", basket)

      router.push("/my-baskets")
    } catch (err) {
      console.error("Error creating basket:", {
        error: err,
        errorString: String(err),
        errorObject: JSON.stringify(err, Object.getOwnPropertyNames(err)),
      })
    }
  }

  return (
    <Box width="100%" p={8}>
      <Heading size="2xl" mb={8}>
        Create New Basket
      </Heading>

      <Box width="100%" p={6}>
        <form onSubmit={handleSubmit}>
          <Box mb={4}>
            <Text mb={2}>Basket Name</Text>
            <Input
              value={basketName}
              onChange={e => setBasketName(e.target.value)}
              placeholder="Enter basket name"
              mb={4}
            />
          </Box>

          <Box mb={4}>
            <Text mb={2}>Description (Optional)</Text>
            <Textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Enter a description for your basket"
              mb={4}
            />
          </Box>

          <Button
            type="submit"
            colorScheme="blue"
            width="100%"
            mt={4}
            disabled={!basketName.trim() || Object.values(selectedProducts).filter(Boolean).length === 0}
          >
            Create Basket
          </Button>
        </form>
      </Box>
    </Box>
  )
}
