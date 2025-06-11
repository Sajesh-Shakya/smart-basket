"use client"

import getProducts, { StoreProduct } from "@/actions/getProducts"
import JourneySteps from "@/components/journeySteps"
import { assignProductToCategory, fetchCategories } from "@/helpers/localListFunctions"

import ProductOption from "./productOption"

import { Button, Heading, Icon, Portal, Select, Spinner, Stack, VStack, createListCollection } from "@chakra-ui/react"
import { useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"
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
  const router = useRouter()

  // Selected product ID for each category
  const [selectedProducts, setSelectedProducts] = useState<SelectedProducts>({})

  const [products, setProducts] = useState<StoreProduct[]>([])

  const [selectedStore, setSelectedStore] = useState<number>(0)

  // Fetch products for the selected categories
  useEffect(() => {
    const fetchProducts = async () => {
      const categories = Object.keys(fetchCategories()) // Fetch categories from local storage

      // fetch products from the server and sort them
      const products = (await getProducts(categories)).sort((storeProductA, storeProductB) => {
        // prioritise store which has more matching items
        const storeANumCategories = storeProductA.categoryProducts.length
        const storeBNumCategories = storeProductB.categoryProducts.length

        if (storeANumCategories !== storeBNumCategories || storeANumCategories === 0) {
          return storeBNumCategories - storeANumCategories
        }

        // if stores have the same number of matching items,
        // compare the sum of prices of the cheapest product in each category
        // and prioritise the store with the cheaper total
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
  }, [])

  useEffect(() => {
    if (!products.length) return
    const categoryProducts = products[selectedStore].categoryProducts
    // select the first item in each product group by default
    if (categoryProducts && categoryProducts.length > 0) {
      const initialSelection: SelectedProducts = {}
      categoryProducts.forEach(({ category, products: items }) => {
        if (products.length > 0) {
          initialSelection[category] = items[0].id
          assignProductToCategory(category, {
            name: items[0].name,
            id: items[0].id,
            price: items[0].price,
            store: {
              name: products[0].store,
            },
          })
        }
      })
      setSelectedProducts(initialSelection)
    }
  }, [products, selectedStore])

  const selectProduct = (category: string, id: number) => {
    setSelectedProducts(prev => ({ ...prev, [category]: id }))
  }

  const saveBasket = () => {
    router.push("/buy-items")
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
              .map(({ category, products: items }, index) => (
                <ProductOption
                  key={index}
                  category={category}
                  products={items}
                  handleSelect={id => selectProduct(category, id)}
                  selectedProductID={selectedProducts[category]}
                  store={products[selectedStore].store}
                />
              ))}
          </Stack>
          <Button onClick={saveBasket} variant="subtle" w={"100%"} size={"xl"} colorPalette={"blue"}>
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
