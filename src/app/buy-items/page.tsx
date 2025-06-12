"use client"

import { ProductsByStore, getCartByStore } from "@/actions/getCartByStore"
import { SelectedProducts } from "@/app/customise-list/page"
import JourneySteps, { Journey } from "@/components/journeySteps"

import {
  Accordion,
  Box,
  ButtonGroup,
  Checkbox,
  HStack,
  Heading,
  IconButton,
  Span,
  Stack,
  Text,
  VStack,
} from "@chakra-ui/react"
import React from "react"
import { useEffect, useState } from "react"
import { FaEdit, FaTrash } from "react-icons/fa"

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

        const selectedProducts: SelectedProducts = JSON.parse(localStorage.getItem("basket") || "{}")

        const products = await getCartByStore(selectedProducts)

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
    setStoreItems(prevItems =>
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
        .filter(x => x !== null),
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
  const areAllStoreProductsChecked = (storeId: number, products: { id: number }[]) => {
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
          total += product.price * product.quantity
        }
      })
    })
    return total
  }

  const getJourney = (): [number, Journey] => {
    const isGroup = localStorage.getItem("isGroup") === "true"
    const isOwner = localStorage.getItem("isHost") === "true"
    if (isGroup && isOwner) {
      return [4, "group-host"]
    } else if (isGroup) {
      return [2, "group-guest"]
    } else {
      return [3, "single"]
    }
  }

  return (
    <VStack w="100%" align={"stretch"}>
      <JourneySteps step={getJourney()[0] + (boughtEverything ? 1 : 0)} journey={getJourney()[1]} />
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
                                color={checkedItems[storeItem.store.id]?.[product.id] ? "gray.500" : "inherit"}
                              >
                                {product.quantity}x {product.name} - £{(product.price / 100).toFixed(2)} each
                              </Text>
                            </Checkbox.Label>
                          </Checkbox.Root>
                          <ButtonGroup variant="ghost" size="sm">
                            <IconButton
                              aria-label="Edit item"
                              onClick={e => {
                                e.stopPropagation()
                                // TODO: Implement edit functionality
                              }}
                            >
                              <FaEdit />
                            </IconButton>
                            <IconButton
                              aria-label="Delete item"
                              colorPalette="red"
                              onClick={e => {
                                e.stopPropagation()
                                handleDeleteItem(storeItem.store.id, product.id)
                              }}
                            >
                              <FaTrash />
                            </IconButton>
                          </ButtonGroup>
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
