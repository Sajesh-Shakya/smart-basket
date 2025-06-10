"use client"

import getProducts, { StoreProduct } from "@/actions/getProducts"
import writeBasket from "@/actions/writeBasket"
import JourneySteps from "@/components/journeySteps"

import ProductOption from "./productOption"

import { Button, Heading, Icon, Portal, Select, Spinner, Stack, VStack, createListCollection } from "@chakra-ui/react"
import { useRouter, useSearchParams } from "next/navigation"
import React, { useEffect, useMemo, useState } from "react"
import { FaArrowRight } from "react-icons/fa"

type SelectedProducts = {
  [key: string]: number
}

interface StoreSelectorProps {
  storeProducts: StoreProduct[]
  selectedStore: number
  setSelectedStore: (store: number) => void
}

function StoreSelector({ storeProducts, selectedStore, setSelectedStore }: StoreSelectorProps) {
  const storesCollection = createListCollection({
    items: storeProducts.map(({ store }, index) => ({
      value: index.toString(),
      label: store,
    })),
  })

  return (
    <Select.Root
      collection={storesCollection}
      value={[selectedStore.toString()]}
      onValueChange={e => setSelectedStore(parseInt(e.value[0]))}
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

  const [selectedStore, setSelectedStore] = useState<number>(0)

  // Fetch products for the selected categories
  useEffect(() => {
    const fetchProducts = async () => {
      const products = (await getProducts(categories)).sort((storeProductA, storeProductB) => {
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

      setProducts(products)
    }
    fetchProducts()
  }, [categories])

  useEffect(() => {
    if (!products.length) return
    const categoryProducts = products[selectedStore].categoryProducts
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
  }, [products, selectedStore])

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
      {!products.length ? (
        <Spinner />
      ) : (
        <>
          <Stack direction={"column"} width={"100%"}>
            <StoreSelector storeProducts={products} selectedStore={selectedStore} setSelectedStore={setSelectedStore} />
            {products[selectedStore]?.categoryProducts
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
