import { useAvailableItems } from "@/hooks/useAvailableItems"

import { Box, Combobox, HStack, Portal, Spinner, useFilter, useListCollection } from "@chakra-ui/react"
import { useVirtualizer } from "@tanstack/react-virtual"
import React, { useRef } from "react"
import { flushSync } from "react-dom"

export const InputBox = ({ onEnter, items }: { onEnter: (value: string) => void; items: string[] }) => {
  const availableItemsInitial = useAvailableItems()
  const availableItemsInitialSet = new Set(availableItemsInitial.map(item => item.name))
  const availableItems = availableItemsInitial
    .filter(item => !items.includes(item.name))
    .sort((a, b) => a.name.length - b.name.length)

  const contentRef = useRef<HTMLDivElement>(null)

  const { contains } = useFilter({ sensitivity: "base" })

  const { collection, filter } = useListCollection({
    initialItems: availableItems,
    itemToString: item => item.name,
    itemToValue: item => item.name,
    filter: contains,
  })

  // Must use tanstack virtualizer to handle large lists efficiently
  // See https://chakra-ui.com/docs/components/combobox#virtualization
  const virtualizer = useVirtualizer({
    count: collection.size,
    getScrollElement: () => contentRef.current,
    estimateSize: () => 40,
    overscan: 10,
    measureElement: el => el.getBoundingClientRect().height, // Measure actual height
  })

  const handleScrollToIndexFn = (details: { index: number }) => {
    flushSync(() => {
      virtualizer.scrollToIndex(details.index, {
        align: "center",
        behavior: "auto",
      })
    })
  }

  return (
    <Combobox.Root
      size="lg"
      collection={collection}
      onInputValueChange={e => filter(e.inputValue)}
      scrollToIndexFn={handleScrollToIndexFn}
      onValueChange={e => {
        if (e.value[0]) {
          onEnter(e.value[0])
        }
      }}
      inputBehavior="autocomplete"
      selectionBehavior="clear"
      variant="flushed"
      w={"100%"}
    >
      <Combobox.Control>
        <HStack>
          {availableItemsInitial.length === 0 && <Spinner />}
          <Combobox.Input
            placeholder="Type to search"
            onKeyDown={e => {
              if (e.key === "Enter") {
                const value = e.currentTarget.value.trim()
                if (availableItemsInitialSet.has(value)) {
                  if (!items.includes(value)) {
                    onEnter(value)
                  }
                } else {
                  // Prevent closing the combobox if the item is not in the list
                  e.preventDefault()
                }
              }
            }}
          />
        </HStack>
        <Combobox.IndicatorGroup>
          <Combobox.Trigger />
        </Combobox.IndicatorGroup>
      </Combobox.Control>
      <Portal>
        <Combobox.Positioner>
          <Combobox.Content ref={contentRef}>
            <div
              style={{
                height: `${virtualizer.getTotalSize()}px`,
                width: "100%",
                position: "relative",
              }}
            >
              {virtualizer.getVirtualItems().map(virtualItem => {
                const item = collection.items[virtualItem.index]
                return (
                  <Combobox.Item
                    item={item}
                    key={virtualItem.key}
                    data-index={virtualItem.index}
                    ref={el => virtualizer.measureElement(el)}
                    style={{
                      position: "absolute",
                      top: `${virtualItem.start}px`,
                      width: "100%",
                    }}
                  >
                    <HStack width="100%" justifyContent="space-between">
                      <Combobox.ItemText>{item.name}</Combobox.ItemText>
                      <Box color="gray.500" fontSize="sm">
                        £{(item.pricePerUnit / 100).toFixed(2)}/{item.unit}
                      </Box>
                    </HStack>
                  </Combobox.Item>
                )
              })}
            </div>
          </Combobox.Content>
        </Combobox.Positioner>
      </Portal>
    </Combobox.Root>
  )
}
