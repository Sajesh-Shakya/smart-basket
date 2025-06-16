import { StoreProduct } from "@/actions/getProducts"

import { HStack, Portal, Select, Span, VStack, createListCollection } from "@chakra-ui/react"
import React from "react"

interface StoreSelectorProps {
  storeProducts: StoreProduct[]
  selectedStores: number[]
  setSelectedStores: (stores: number[]) => void
}

export function StoreSelector({ storeProducts, selectedStores, setSelectedStores }: StoreSelectorProps) {
  const storesCollection = createListCollection({
    items: storeProducts.map(({ store }, index) => {
      let extraText = ""

      if (index === 0) extraText = "Cheapest"
      if (index === storeProducts.length - 1) extraText = "Most expensive"

      return {
        value: index.toString(),
        label: store,
        description: extraText,
      }
    }),
  })

  return (
    <Select.Root
      collection={storesCollection}
      value={selectedStores.map(store => store.toString())}
      onValueChange={e => setSelectedStores(e.value.map(value => parseInt(value)))}
      multiple
      size={"lg"}
      my={5}
    >
      <Select.HiddenSelect />
      <Select.Label>Select preferred store(s):</Select.Label>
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
                <HStack w={"100%"} justify={"space-between"}>
                  <VStack w={"100%"} align={"start"}>
                    <Select.ItemText>{store.label}</Select.ItemText>
                    {store.description && (
                      <Span color="fg.muted" textStyle="xs">
                        {store.description}
                      </Span>
                    )}
                  </VStack>
                  <Select.ItemIndicator />
                </HStack>
              </Select.Item>
            ))}
          </Select.Content>
        </Select.Positioner>
      </Portal>
    </Select.Root>
  )
}
