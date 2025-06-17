"use client"

import { ProductsByStore, getCartByStore } from "@/actions/getCartByStore"
import { StoreItems } from "@/app/buy-items/storeItems"
import { SelectedProducts } from "@/app/customise-list/page"
import StoreMap from "@/components/StoreMap"
import TravelTimes from "@/components/TravelTimes"
import JourneySteps, { Journey } from "@/components/journeySteps"
import QuantityAdjuster from "@/components/quantityAdjuster"
import { useUserLocation } from "@/hooks/useUserLocation"

import {
  Alert,
  Box,
  Button,
  Dialog,
  Field,
  HStack,
  Heading,
  Input,
  InputGroup,
  NumberInput,
  RadioCard,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react"
import React, { useEffect, useState } from "react"
import ConfettiExplosion from "react-confetti-explosion"

export type CheckedItems = {
  [storeId: number]: {
    [productId: number]: boolean
  }
}

export default function ListView() {
  const [boughtEverything, setBoughtEverything] = useState(false)
  const [storeItems, setStoreItems] = useState<ProductsByStore[]>([])
  const [selectedStoreId, setSelectedStoreId] = useState<number>(0)
  const [checkedItems, setCheckedItems] = useState<CheckedItems>({})
  const [googleMapsLoaded, setGoogleMapsLoaded] = useState(false)
  const [isExploding, setIsExploding] = useState(false)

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

  useEffect(() => {
    if (boughtEverything) {
      setIsExploding(boughtEverything)
      setTimeout(() => {
        setIsExploding(false)
      }, 3000) // Reset explosion after 3 seconds
    } else {
      setIsExploding(false)
    }
  }, [boughtEverything])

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

  const { userLocation, isLoading: isLoadingLocation, error: locationError } = useUserLocation()

  function renderStoreMap() {
    const selectedStore = storeItems.find(item => item.store.id === selectedStoreId)?.store || storeItems[0].store
    return (
      <StoreMap
        lat={selectedStore.latitude}
        lng={selectedStore.longitude}
        storeName={selectedStore.name}
        onGoogleMapsLoad={() => setGoogleMapsLoaded(true)}
      />
    )
  }

  // For item editing
  const [itemEditName, setItemEditName] = React.useState("")
  const [itemEditPrice, setItemEditPrice] = React.useState<number | null>(0)
  const [itemEditQuantity, setItemEditQuantity] = React.useState(1)
  const [editingItem, setEditingItem] = React.useState<{ storeId: number; productId: number } | null>(null)

  const submitEdit = () => {
    if (editingItem) {
      const { storeId, productId } = editingItem
      setStoreItems(prevItems =>
        prevItems.map(storeItem => {
          if (storeItem.store.id === storeId) {
            return {
              ...storeItem,
              products: storeItem.products.map(product => {
                if (product.id === productId) {
                  return {
                    ...product,
                    name: itemEditName,
                    price: (itemEditPrice || 0) * 100,
                    quantity: itemEditQuantity,
                  }
                }
                return product
              }),
            }
          }
          return storeItem
        }),
      )
      setEditingItem(null)
    }
  }

  return (
    <VStack w="100%" align={"stretch"}>
      <Dialog.Root placement={"center"} open={editingItem !== null} onOpenChange={() => setEditingItem(null)}>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content m={4}>
            <Dialog.CloseTrigger />
            <Dialog.Header>
              <Dialog.Title>Edit Item</Dialog.Title>
            </Dialog.Header>
            <Dialog.Body>
              <VStack gap={4}>
                <Field.Root required>
                  <Field.Label>
                    Item Name <Field.RequiredIndicator />
                  </Field.Label>
                  <Input
                    value={itemEditName}
                    onChange={e => setItemEditName(e.target.value)}
                    placeholder="Enter item name"
                  />
                </Field.Root>
                <Field.Root required>
                  <Field.Label>
                    Item Price <Field.RequiredIndicator />
                  </Field.Label>
                  <NumberInput.Root
                    step={0.01}
                    value={itemEditPrice?.toString()}
                    onValueChange={e => setItemEditPrice(isNaN(e.valueAsNumber) ? null : e.valueAsNumber)}
                  >
                    <NumberInput.Control />
                    <InputGroup startAddon={"£"}>
                      <NumberInput.Input placeholder="Enter item price" />
                    </InputGroup>
                  </NumberInput.Root>
                </Field.Root>
                <Field.Root required>
                  <Field.Label>
                    Item Quantity <Field.RequiredIndicator />
                  </Field.Label>
                  <QuantityAdjuster onChange={setItemEditQuantity} initialValue={itemEditQuantity} />
                </Field.Root>
                <Button onClick={submitEdit}>Confirm</Button>
              </VStack>
            </Dialog.Body>
          </Dialog.Content>
        </Dialog.Positioner>
        {typeof localStorage !== "undefined" && (
          <HStack gap={0}>
            <JourneySteps step={getJourney()[0] + (boughtEverything ? 1 : 0)} journey={getJourney()[1]} />{" "}
            {isExploding && (
              <Box w={0} overflow={"hidden"}>
                <ConfettiExplosion duration={3000} particleCount={200} />
              </Box>
            )}
          </HStack>
        )}
        <Heading size="2xl" alignSelf={"center"} mb={4}>
          Your Shopping List
        </Heading>

        {storeItems.length === 0 ? (
          <Box w={"100%"} textAlign={"center"}>
            <Spinner />
          </Box>
        ) : (
          <>
            <RadioCard.Root
              value={selectedStoreId.toString()}
              onValueChange={e => setSelectedStoreId(parseInt(e.value!))}
            >
              {storeItems.map((storeItem, index) => (
                <Box onClick={() => setSelectedStoreId(storeItem.store.id)} key={index}>
                  <StoreItems
                    storeItems={storeItem}
                    checkedItems={checkedItems}
                    handleCheckboxChange={handleCheckboxChange}
                    handleDeleteItem={handleDeleteItem}
                    setItemEditName={setItemEditName}
                    setItemEditPrice={setItemEditPrice}
                    setItemEditQuantity={setItemEditQuantity}
                    setItemEditStoreId={productId => setEditingItem({ storeId: storeItem.store.id, productId })}
                  >
                    {!isLoadingLocation && userLocation && (
                      <TravelTimes
                        origin={userLocation}
                        destination={{
                          lat: storeItem.store.latitude,
                          lng: storeItem.store.longitude,
                          label: storeItem.store.name,
                        }}
                        googleMapsLoaded={googleMapsLoaded}
                      />
                    )}
                  </StoreItems>
                </Box>
              ))}
            </RadioCard.Root>

            <Text fontWeight="bold" my={4} fontSize="lg">
              Total of checked items: £{(calculateTotal() / 100).toFixed(2)}
            </Text>

            {storeItems.length > 0 && selectedStoreId && renderStoreMap()}
            {locationError && (
              <Alert.Root status="warning" mb={4}>
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title fontWeight="bold">Location Error</Alert.Title>
                  <Alert.Description>{locationError}</Alert.Description>
                </Alert.Content>
              </Alert.Root>
            )}
          </>
        )}
      </Dialog.Root>
    </VStack>
  )
}
