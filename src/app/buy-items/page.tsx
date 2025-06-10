"use client"

import { Product } from "@/../generated/prisma"
import { ProductsByStore, getCartByStore } from "@/actions/getCartByStore"
import JourneySteps from "@/components/journeySteps"

import { Accordion, Box, Checkbox, HStack, Heading, IconButton, Span, Stack, Text, VStack } from "@chakra-ui/react"
import React from "react"
import { useEffect, useState } from "react"
import { FiEdit2, FiTrash2 } from "react-icons/fi"

export default function ListView() {
  const [boughtEverything, setBoughtEverything] = useState(false)
  const [storeItems, setStoreItems] = useState<ProductsByStore[]>([])
  const [expandedStore, setExpandedStore] = useState<number | null>(null)
  const [checkedItems, setCheckedItems] = useState<{
    [storeId: number]: {
      [productId: number]: boolean
    }
  }>({})

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // will return localStorage uid or 0 if not set
        const uid = Number(localStorage.getItem("uid") || "0")

        const products = await getCartByStore(uid)
        setStoreItems(products)

        // Set the first store as expanded by default( if any stores exist)
        if (products.length > 0) {
          setExpandedStore(products[0].store.id)
        }

        // Initialize checkedItems state
        const initialCheckedItems: { [storeId: number]: { [productId: number]: boolean } } = {}
        products.forEach(storeItem => {
          initialCheckedItems[storeItem.store.id] = {}
          storeItem.products.forEach(product => {
            initialCheckedItems[storeItem.store.id][product.id] = false
          })
        })
        setCheckedItems(initialCheckedItems)
      } catch (error) {
        console.error("Error fetching products:", error)
      }
    }
    fetchProducts()
  }, [])

  const handleDeleteItem = (storeId: number, productId: number) => {
    setStoreItems(
      prevItems =>
        prevItems
          .map(storeItem => {
            if (storeItem.store.id === storeId) {
              // Filter out the deleted product
              const updatedProducts = storeItem.products.filter(product => product.id !== productId)

              // If no products left in the store, remove the store entry
              if (updatedProducts.length === 0) {
                return null
              }

              return {
                ...storeItem,
                products: updatedProducts,
              }
            }
            return storeItem
          })
          .filter(Boolean) as ProductsByStore[], // Remove any null entries from deleted stores
    )

    // Also remove from checkedItems state
    setCheckedItems(prev => {
      const newState = { ...prev }
      if (newState[storeId]) {
        delete newState[storeId][productId]
        // If no more products in this store, remove the store entry
        if (Object.keys(newState[storeId]).length === 0) {
          delete newState[storeId]
        }
      }
      return newState
    })
  }

  // Calculate if all products in a store are checked
  const areAllStoreProductsChecked = (storeId: number, products: Product[]) => {
    if (!checkedItems[storeId]) return false

    return products.every(product => checkedItems[storeId][product.id])
  }

  // Handle individual product checkbox change
  const handleCheckboxChange = (storeId: number, productId: number, checked: boolean) => {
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
    const storeItem = storeItems.find(item => item.store.id === storeId)
    if (storeItem && areAllStoreProductsChecked(storeId, storeItem.products)) {
      // Find the next store that is has not had all its products checked
      const nextStore = storeItems.find(
        item => item.store.id !== storeId && !areAllStoreProductsChecked(item.store.id, item.products),
      )
      if (nextStore) {
        setExpandedStore(nextStore.store.id)
      } else {
        // If all stores have been checked, collapse the accordion
        setExpandedStore(null)
        setBoughtEverything(true)
        return
      }
    }

    setBoughtEverything(false)
  }

  const calculateTotal = () => {
    let total = 0

    storeItems.forEach(storeItem => {
      const storeId = storeItem.store.id

      storeItem.products.forEach(product => {
        const productId = product.id
        if (checkedItems[storeId]?.[productId]) {
          total += product.price
        }
      })
    })
    return total
  }

  return (
    <VStack w="100%" align={"stretch"}>
      <JourneySteps step={boughtEverything ? 4 : 3} />
      <Heading size="2xl" alignSelf={"center"}>
        Buy Your Items
      </Heading>

      <VStack align="start" mb={4} p={4}>
        <Accordion.Root
          value={expandedStore ? [expandedStore.toString()] : []}
          onValueChange={e => setExpandedStore(e.value.length > 0 ? parseInt(e.value[0]) : null)}
        >
          {storeItems.map(storeItem => {
            return (
              <Accordion.Item key={storeItem.store.id} value={storeItem.store.id.toString()}>
                <Accordion.ItemTrigger>
                  <Span flex="1">{storeItem.store.name}</Span>
                  <Accordion.ItemIndicator />
                </Accordion.ItemTrigger>
                <Accordion.ItemContent>
                  <Accordion.ItemBody>
                    <Stack align="flex-start">
                      {storeItem.products.map(product => (
                        <HStack key={product.id} width="100%" justify="space-between" gap={4}>
                          <Checkbox.Root
                            checked={checkedItems[storeItem.store.id]?.[product.id] || false}
                            onCheckedChange={e => handleCheckboxChange(storeItem.store.id, product.id, !!e.checked)}
                            flex="1"
                          >
                            <Checkbox.HiddenInput />
                            <Checkbox.Control>
                              <Checkbox.Indicator />
                            </Checkbox.Control>
                            <Checkbox.Label>
                              <Text
                                as={checkedItems[storeItem.store.id]?.[product.id] ? "s" : "span"}
                                color={checkedItems[storeItem.store.id]?.[product.id] ? "gray.500" : "default"}
                              >
                                {product.name} - £{(product.price / 100).toFixed(2)}
                              </Text>
                            </Checkbox.Label>
                          </Checkbox.Root>
                          <HStack>
                            <IconButton
                              aria-label="Edit item"
                              size="sm"
                              variant="ghost"
                              onClick={e => {
                                e.stopPropagation()
                                // TODO: Implement edit functionality
                              }}
                            >
                              <FiEdit2 />
                            </IconButton>
                            <IconButton
                              aria-label="Delete item"
                              size="sm"
                              variant="ghost"
                              colorScheme="red"
                              onClick={e => {
                                e.stopPropagation()
                                handleDeleteItem(storeItem.store.id, product.id)
                              }}
                            >
                              <FiTrash2 />
                            </IconButton>
                          </HStack>
                        </HStack>
                      ))}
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
    </VStack>
  )
}
