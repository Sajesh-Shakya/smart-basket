"use client"

import fetchBaskets from "@/actions/fetchBaskets"
import { getUid } from "@/utils/uid"

import { Box, Button, HStack, Heading, Text, VStack } from "@chakra-ui/react"
import { Home } from "@mui/icons-material"
import Link from "next/link"
import React, { useEffect, useState } from "react"

interface Product {
  id: number
  name: string
  price: number
  store: {
    name: string
  }
}

interface ProductBasket {
  product: Product
}

interface Basket {
  id: number
  name: string | null
  description: string | null
  createdAt: Date
  products: ProductBasket[]
  myBasketsId: number | null
}

export default function MyBaskets() {
  const [baskets, setBaskets] = useState<Basket[]>([])

  useEffect(() => {
    const fetchBasketsData = async () => {
      try {
        const uid = getUid()
        if (!uid) {
          console.error("User ID not found")
          return
        }

        const fetchedBaskets = await fetchBaskets(uid)
        setBaskets(fetchedBaskets)
      } catch (error) {
        console.error("Error fetching baskets:", error)
      }
    }

    fetchBasketsData()
  }, [])

  return (
    <Box width="100%" p={8}>
      <HStack justify="space-between" align="center" width="100%" mb={8}>
        <Heading size="2xl">My Baskets</Heading>
        <Link href="/">
          <Button colorScheme="gray" variant="outline" width="fit-content">
            <Home fontSize="small" style={{ marginRight: "8px" }} />
            Home
          </Button>
        </Link>
      </HStack>

      <Box width="100%" p={4}>
        {baskets.length === 0 ? (
          <Text>No baskets created yet. Create one above!</Text>
        ) : (
          <Box>
            {baskets.map((basket, index) => (
              <Box key={index} p={3} width="100%" borderWidth="1px" borderRadius="md" mb={4}>
                <VStack>
                  <Heading size="md">Basket {index + 1}</Heading>
                  <Text>Created: {new Date(basket.createdAt).toLocaleDateString()}</Text>
                  {basket.name && <Text>Name: {basket.name}</Text>}
                  {basket.description && <Text>Description: {basket.description}</Text>}
                  <Text>Products:</Text>
                  {basket.products.length === 0 ? (
                    <Text>No products in this basket</Text>
                  ) : (
                    <VStack align="start">
                      {(() => {
                        const uniqueProducts = []
                        const seenNames = new Set()

                        for (const productEntry of basket.products) {
                          const productName = productEntry.product.name
                          if (!seenNames.has(productName)) {
                            seenNames.add(productName)
                            uniqueProducts.push(productEntry)
                          }
                        }

                        return uniqueProducts.map((productEntry, index) => (
                          <Box key={index}>
                            <Text>{productEntry.product.name}</Text>
                          </Box>
                        ))
                      })()}
                    </VStack>
                  )}
                  <Button
                    colorScheme="green"
                    onClick={() => {
                      console.log("Viewing basket", basket)
                    }}
                  >
                    View Basket
                  </Button>
                </VStack>
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}
