"use client"

import { ProductsByStore, getCartByStore } from "@/actions/getCartByStore"
import { SelectedProducts } from "@/app/customise-list/page"
import StoreMap from "@/components/StoreMap"
import TravelTimes from "@/components/TravelTimes"
import JourneySteps, { Journey } from "@/components/journeySteps"
import { useUserLocation } from "@/hooks/useUserLocation"

import { Box, ButtonGroup, Container, Flex, Heading, Text, VStack } from "@chakra-ui/react"
import React from "react"
import { useEffect, useState } from "react"
import { FaChevronDown, FaChevronUp, FaEdit, FaInfoCircle, FaTrash } from "react-icons/fa"

export default function ListView() {
  const [boughtEverything, setBoughtEverything] = useState(false)
  const [storeItems, setStoreItems] = useState<ProductsByStore[]>([])
  const [selectedStoreId, setSelectedStoreId] = useState<number | null>(null)
  const [checkedItems, setCheckedItems] = useState<{
    [storeId: number]: {
      [productId: number]: boolean
    }
  }>({})

  const fetchProducts = React.useCallback(async () => {
    try {
      const selectedProducts: SelectedProducts = JSON.parse(localStorage.getItem("basket") || "{}")
      const products = await getCartByStore(selectedProducts)

      setStoreItems(prevItems => {
        // Only update if the products have actually changed
        if (JSON.stringify(prevItems) !== JSON.stringify(products)) {
          return products
        }
        return prevItems
      })

      // Set the first store as selected by default if none is selected
      if (products.length > 0 && !selectedStoreId) {
        setSelectedStoreId(products[0].store.id)
      }

      // Only update checkedItems if it's empty (initial load)
      setCheckedItems(prev => {
        if (Object.keys(prev).length === 0) {
          const initialCheckedItems: { [storeId: number]: { [productId: number]: boolean } } = {}
          products.forEach(storeItem => {
            initialCheckedItems[storeItem.store.id] = {}
            storeItem.products.forEach(product => {
              initialCheckedItems[storeItem.store.id][product.id] = false
            })
          })
          return initialCheckedItems
        }
        return prev
      })
    } catch (error) {
      console.error("Error fetching products:", error)
    }
  }, [selectedStoreId])

  // Load products on initial mount only
  useEffect(() => {
    fetchProducts()
  }, [fetchProducts])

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
      } else {
        // If all stores have been checked, collapse the accordion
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

  const [expandedStores, setExpandedStores] = useState<number[]>([])

  const toggleStore = (storeId: number) => {
    setExpandedStores(prev => (prev.includes(storeId) ? prev.filter(id => id !== storeId) : [...prev, storeId]))
  }

  const { userLocation, isLoading: isLoadingLocation, error: locationError } = useUserLocation()

  return (
    <VStack w="100%" align={"stretch"}>
      {typeof localStorage !== "undefined" && (
        <JourneySteps step={getJourney()[0] + (boughtEverything ? 1 : 0)} journey={getJourney()[1]} />
      )}
      <Heading size="2xl" alignSelf={"center"}>
        Your Shopping List
      </Heading>
      <Container maxW="container.xl">
        <Box mt={8}>
          {locationError && (
            <Box bg="yellow.50" p={3} borderRadius="md" mb={4} display="flex" alignItems="center" gap={2}>
              <FaInfoCircle color="#D69E2E" />
              <Text color="yellow.800" fontSize="sm">
                {locationError}
              </Text>
            </Box>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {storeItems.map((storeItem, index) => (
              <Box
                key={`${storeItem.store.id}-${index}`}
                borderWidth="1px"
                borderRadius="lg"
                p={4}
                cursor="pointer"
                onClick={() => {
                  setSelectedStoreId(storeItem.store.id)
                  toggleStore(storeItem.store.id)
                }}
                borderColor={selectedStoreId === storeItem.store.id ? "blue.500" : "gray.200"}
                style={{ borderWidth: selectedStoreId === storeItem.store.id ? "2px" : "1px" }}
                transition="all 0.2s"
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Flex direction="column">
                    <h2
                      style={{
                        fontSize: "1.25rem",
                        fontWeight: "bold",
                        color: selectedStoreId === storeItem.store.id ? "#3182ce" : "inherit",
                        margin: 0,
                      }}
                    >
                      {storeItem.store.name}
                    </h2>
                    {!isLoadingLocation && userLocation && (
                      <Box mt={1}>
                        <TravelTimes
                          origin={userLocation}
                          destination={{
                            lat: storeItem.store.latitude,
                            lng: storeItem.store.longitude,
                            label: storeItem.store.name,
                          }}
                          compact={true}
                        />
                      </Box>
                    )}
                  </Flex>
                  <button
                    onClick={e => {
                      e.stopPropagation()
                      toggleStore(storeItem.store.id)
                    }}
                    style={{ background: "none", border: "none", cursor: "pointer" }}
                  >
                    {expandedStores.includes(storeItem.store.id) ? <FaChevronUp /> : <FaChevronDown />}
                  </button>
                </div>
                {expandedStores.includes(storeItem.store.id) && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {storeItem.products.map(product => (
                      <div key={product.id} style={{ display: "flex", justifyContent: "space-between", gap: "16px" }}>
                        <div
                          style={{ display: "flex", gap: "16px", alignItems: "center" }}
                          onClick={e => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            checked={checkedItems[storeItem.store.id]?.[product.id] || false}
                            onChange={e => {
                              e.stopPropagation()
                              handleCheckboxChange(storeItem.store.id, product.id, e.target.checked)
                            }}
                            onClick={e => e.stopPropagation()}
                            style={{
                              width: "18px",
                              height: "18px",
                              cursor: "pointer",
                            }}
                          />
                          <Text
                            as={checkedItems[storeItem.store.id]?.[product.id] ? "s" : "span"}
                            color={checkedItems[storeItem.store.id]?.[product.id] ? "gray.500" : "inherit"}
                          >
                            {product.name} - £{(product.price / 100).toFixed(2)}
                          </Text>
                        </div>
                        <ButtonGroup size="sm" variant="ghost">
                          <button
                            aria-label="Edit item"
                            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                              e.stopPropagation()
                              // TODO: Implement edit functionality
                            }}
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              padding: "4px",
                              margin: "0 2px",
                            }}
                          >
                            <FaEdit />
                          </button>
                          <button
                            aria-label="Delete item"
                            onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                              e.stopPropagation()
                              handleDeleteItem(storeItem.store.id, product.id)
                            }}
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              padding: "4px",
                              margin: "0 2px",
                              color: "#E53E3E",
                            }}
                          >
                            <FaTrash />
                          </button>
                        </ButtonGroup>
                      </div>
                    ))}
                  </div>
                )}
              </Box>
            ))}
          </div>
        </Box>
      </Container>
      <Box borderTop="1px" borderColor="gray.200" pt={6} pb={6}>
        <Text fontWeight="bold" mb={4} fontSize="lg">
          Total of checked items: £{(calculateTotal() / 100).toFixed(2)}
        </Text>
        {storeItems.length > 0 &&
          selectedStoreId &&
          (() => {
            const selectedStore =
              storeItems.find(item => item.store.id === selectedStoreId)?.store || storeItems[0].store
            return (
              <Box maxW="600px" mx="auto" mt={6}>
                <StoreMap lat={selectedStore.latitude} lng={selectedStore.longitude} storeName={selectedStore.name} />
              </Box>
            )
          })()}
      </Box>
    </VStack>
  )
}
