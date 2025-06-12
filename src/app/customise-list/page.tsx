"use client"

import { Product } from "@/../generated/prisma"
import getProducts, { StoreProduct } from "@/actions/getProducts"
import JourneySteps, { Journey } from "@/components/journeySteps"

import ProductOption from "./productOption"

import {
  Button,
  Heading,
  Icon,
  List,
  Portal,
  Select,
  Spinner,
  Stack,
  VStack,
  createListCollection,
} from "@chakra-ui/react"
import { useRouter, useSearchParams } from "next/navigation"
import React, { useEffect, useMemo, useState } from "react"
import { FaArrowRight } from "react-icons/fa"

export type SelectedProducts = {
  [key: string]: {
    id: number
    quantity: number
  }
}

export type ProductWithStore = Product & {
  store: string
}

interface StoreSelectorProps {
  storeProducts: StoreProduct[]
  selectedStores: number[]
  setSelectedStores: (stores: number[]) => void
}

function StoreSelector({ storeProducts, selectedStores, setSelectedStores }: StoreSelectorProps) {
  const storesCollection = createListCollection({
    items: storeProducts.map(({ store }, index) => ({
      value: index.toString(),
      label: store,
    })),
  })

  return (
    <Select.Root
      collection={storesCollection}
      value={selectedStores.map(store => store.toString())}
      onValueChange={e => setSelectedStores(e.value.map(value => parseInt(value)))}
      multiple
    >
      <Select.HiddenSelect />
      <Select.Control>
        <Select.Trigger>
          <Select.ValueText placeholder="Select a shop" />
        </Select.Trigger>
        <Select.IndicatorGroup>
          <Select.Indicator />
        </Select.IndicatorGroup>
      </Select.Control>
      <Portal>
        <Select.Positioner>
          <Select.Content>
            {storesCollection.items.map(store => (
              <Select.Item item={store} key={store.value}>
                <Select.ItemText>{store.label}</Select.ItemText>
                <Select.ItemIndicator />
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
    </Select.Root>
  )
}

const getProductOptions = (
  category: string,
  selectedStores: number[],
  products: StoreProduct[],
): ProductWithStore[] => {
  // get all possible products for the selected category across the selected stores
  const options: ProductWithStore[] = []
  selectedStores.forEach(storeIndex => {
    const storeProduct = products[storeIndex]
    if (storeProduct) {
      const categoryProduct = storeProduct.categoryProducts.find(cp => cp.category === category)
      if (categoryProduct) {
        categoryProduct.products.forEach(product => {
          options.push({ ...product, store: storeProduct.store })
        })
      }
    }
  })

  // sort options by pricePerUnit
  options.sort((a, b) => a.pricePerUnit - b.pricePerUnit)
  return options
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

  // Selected product ID for each category
  const [selectedProducts, setSelectedProducts] = useState<SelectedProducts>({})

  const [products, setProducts] = useState<StoreProduct[]>([])

  const [selectedStores, setSelectedStores] = useState<number[]>([0])

  useEffect(() => {
    const fetchProducts = async () => {
      // get all stores that have products in the selected categories,
      // each store has a list of categoryProducts,
      // where each categoryProduct has a category and a list of products in that category, sorted by pricePerUnit
      const storeProducts = await getProducts(categories)

      // sort stores based on the number of matching items, then the sum of prices of the cheapest product (price per unit) in each category
      const sortedStoreProducts = storeProducts.sort((storeProductA, storeProductB) => {
        // pick store which has more matching items
        const storeANumCategories = storeProductA.categoryProducts.length
        const storeBNumCategories = storeProductB.categoryProducts.length

        // if stores have different number of matching items,
        if (storeANumCategories !== storeBNumCategories || storeANumCategories === 0) {
          return storeBNumCategories - storeANumCategories
        }

        // if stores have the same number of matching items,
        // compare the sum of prices of the cheapest product in each category
        const sumPriceA = storeProductA.categoryProducts.reduce(
          (sum, { products }) => sum + products[0].pricePerUnit,
          0,
        )
        const sumPriceB = storeProductB.categoryProducts.reduce(
          (sum, { products }) => sum + products[0].pricePerUnit,
          0,
        )
        return sumPriceA - sumPriceB
      })

      setProducts(sortedStoreProducts)
    }
    fetchProducts()
  }, [categories])

  useEffect(() => {
    if (!products.length) return
    const categoryProducts = categories
      .map(category => ({
        category,
        products: getProductOptions(category, selectedStores, products),
      }))
      .filter(({ products }) => products.length > 0)

    // select the first item in each product group by default
    if (categoryProducts && categoryProducts.length > 0) {
      const initialSelection: SelectedProducts = {}
      categoryProducts.forEach(({ category, products }) => {
        if (products.length > 0) {
          initialSelection[category] = { id: products[0].id, quantity: 1 }
        }
      })
      setSelectedProducts(initialSelection)
    }
  }, [categories, products, selectedStores])

  const selectProduct = (category: string, id: number) => {
    setSelectedProducts(prev => ({ ...prev, [category]: { id, quantity: 1 } }))
  }

  const saveBasket = () => {
    setSaving(true)
    localStorage.setItem("basket", JSON.stringify(selectedProducts))
    router.push("/buy-items")
  }

  const getJourney = (): [number, Journey] => {
    const isGroup = localStorage.getItem("isGroup") === "true"
    const isOwner = localStorage.getItem("isHost") === "true"
    if (isGroup && isOwner) {
      return [3, "group-host"]
    } else if (isGroup) {
      return [1, "group-guest"]
    } else {
      return [2, "single"]
    }
  }

  return (
    <VStack w="100%" align={"stretch"}>
      <JourneySteps step={getJourney()[0]} journey={getJourney()[1]} />
      <Heading size="2xl" alignSelf={"center"}>
        Customise Your List
      </Heading>
      {!products.length ? (
        <Spinner />
      ) : (
        <>
          <Stack direction={"column"} width={"100%"}>
            <StoreSelector
              storeProducts={products}
              selectedStores={selectedStores}
              setSelectedStores={setSelectedStores}
            />
            <List.Root>
              {categories.map((category, index) => (
                <ProductOption
                  key={index}
                  category={category}
                  products={getProductOptions(category, selectedStores, products)}
                  handleSelect={id => selectProduct(category, id)}
                  selectedProductID={selectedProducts[category]?.id}
                  onQuantityChange={quantity =>
                    setSelectedProducts(prev => ({
                      ...prev,
                      [category]: { ...prev[category], quantity },
                    }))
                  }
                />
              ))}
            </List.Root>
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
