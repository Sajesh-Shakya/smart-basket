"use client"

import { Product } from "@/../generated/prisma"
import { ProductsByStore, getCartByStore } from "@/actions/getCartByStore"

import Direction from "./direction"

import { Accordion, Box, Checkbox, Heading, Span, Stack, Text, VStack } from "@chakra-ui/react"
import React from "react"
import { useEffect, useState } from "react"

export default function ListView() {
  const [storeItems, setStoreItems] = useState<ProductsByStore[]>([])
  const [expandedStore, setExpandedStore] = useState<string | null>(null)
  const [checkedItems, setCheckedItems] = useState<{
    [storeId: string]: {
      [productId: string]: boolean
    }
  }>({})

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // will return localStorage uid or 0 if not set
        const uid = localStorage.getItem("uid") ? Number(localStorage.getItem("uid")) : 0

        const products = await getCartByStore(uid)
        setStoreItems(products)

        // Set the first store as expanded by default( if any stores exist)
        if (products.length > 0) {
          setExpandedStore(`store-${products[0].store.id}`)
        }

        // Initialize checkedItems state
        const initialCheckedItems: { [storeId: string]: { [productId: string]: boolean } } = {}
        products.forEach(storeItem => {
          initialCheckedItems[`store-${storeItem.store.id}`] = {}
          storeItem.products.forEach(product => {
            initialCheckedItems[`store-${storeItem.store.id}`][`product-${product.id}`] = false
          })
        })
        setCheckedItems(initialCheckedItems)
      } catch (error) {
        console.error("Error fetching products:", error)
      }
    }
    fetchProducts()
  }, [])

  // Calculate if all products in a store are checked
  const areAllStoreProductsChecked = (storeId: string, products: Product[]) => {
    if (!checkedItems[storeId]) return false

    return products.every(product => checkedItems[storeId][`product-${product.id}`] === true)
  }

  // Handle inidividual product checkbox change
  const handleCheckboxChange = (storeId: string, productId: string, checked: boolean) => {
    setCheckedItems(prev => {
      const updatedStoreItems = { ...prev }
      // if the storeId does not exist, create it
      if (!updatedStoreItems[storeId]) {
        updatedStoreItems[storeId] = {}
      }
      updatedStoreItems[storeId][productId] = checked
      return updatedStoreItems
    })

    // If all products in the store are checked, expand the next that has not been expanded
    // Check if all products in the store are checked
    const storeItem = storeItems.find(item => `store-${item.store.id}` === storeId)
    if (storeItem && areAllStoreProductsChecked(storeId, storeItem.products)) {
      // Find the next store that is has not had all its products checked
      const nextStore = storeItems.find(
        item =>
          `store-${item.store.id}` !== storeId && !areAllStoreProductsChecked(`store-${item.store.id}`, item.products),
      )
      if (nextStore) {
        setExpandedStore(`store-${nextStore.store.id}`)
      } else {
        // If all stores have been checked, collapse the accordion
        setExpandedStore(null)
      }
    }
  }

  const calculateTotal = () => {
    let total = 0

    storeItems.forEach(storeItem => {
      const storeId = `store-${storeItem.store.id}`

      storeItem.products.forEach(product => {
        const productId = `product-${product.id}`
        if (checkedItems[storeId]?.[productId]) {
          total += product.price
        }
      })
    })
    return total
  }

  return (
    <Box p={5} maxWidth={"100%"}>
      <h1>Google Map to {}</h1>
      <Direction></Direction>
      <Heading mb={4}>Shopping List</Heading>

      <VStack align="start" mb={4}>
        <Accordion.Root
          value={expandedStore ? [expandedStore] : []}
          onValueChange={e => setExpandedStore(e.value.length > 0 ? e.value[0] : null)}
        >
          {storeItems.map(storeItem => {
            const storeId = `store-${storeItem.store.id}`
            return (
              <Accordion.Item key={storeId} value={storeId}>
                <Accordion.ItemTrigger>
                  <Span flex="1">{storeItem.store.name}</Span>
                  <Accordion.ItemIndicator />
                </Accordion.ItemTrigger>
                <Accordion.ItemContent>
                  <Accordion.ItemBody>
                    <Stack align="flex-start">
                      {storeItem.products.map(product => {
                        const productId = `product-${product.id}`
                        return (
                          <Checkbox.Root
                            key={productId}
                            checked={checkedItems[storeId]?.[productId] || false}
                            onCheckedChange={e => handleCheckboxChange(storeId, productId, !!e.checked)}
                          >
                            <Checkbox.HiddenInput />
                            <Checkbox.Control>
                              <Checkbox.Indicator />
                            </Checkbox.Control>
                            <Checkbox.Label>
                              <Text
                                as={checkedItems[storeId]?.[productId] ? "s" : "span"}
                                color={checkedItems[storeId]?.[productId] ? "gray.500" : "default"}
                              >
                                {product.name} - £{(product.price / 100).toFixed(2)}
                              </Text>
                            </Checkbox.Label>
                          </Checkbox.Root>
                        )
                      })}
                    </Stack>
                  </Accordion.ItemBody>
                </Accordion.ItemContent>
              </Accordion.Item>
            )
          })}
        </Accordion.Root>
      </VStack>

      <Box borderTop="1px" borderColor="gray.200" pt={3}>
        <Text fontWeight="bold">Total of checked items: £{(calculateTotal() / 100).toFixed(2)}</Text>
      </Box>
    </Box>
  )
}
