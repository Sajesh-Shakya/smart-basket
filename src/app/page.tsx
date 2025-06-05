"use client"

import { useAvailableItems } from "@/hooks/useAvailableItems"

import {
  Box,
  Button,
  Card,
  HStack,
  Heading,
  List,
  Portal,
  Text,
  VStack,
  useFilter,
  useListCollection,
  Flex,
} from "@chakra-ui/react"
import { Combobox, Icon } from "@chakra-ui/react"
import { useVirtualizer } from "@tanstack/react-virtual"
import HomeIcon from "@mui/icons-material/Home"
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useEffect, useRef, useState } from "react"
import { flushSync } from "react-dom"
import { ImCross } from "react-icons/im"

const createUID = () => {
  if (typeof window === "undefined") return

  if (!localStorage.uid) {
    const newUid = Math.round(Math.random() * 1000000).toString()
    localStorage.uid = newUid
    // Set cookie that expires in 30 days
    document.cookie = `mybasket=${newUid}; path=/; max-age=${60 * 60 * 24 * 30}; SameSite=Strict`
  }
}

const InputBox = ({ onEnter }: { onEnter: (value: string) => void }) => {
  const availableItems = useAvailableItems().sort((a, b) => a.name.length - b.name.length)
  const [item, setItem] = useState<string[]>([])

  const contentRef = useRef<HTMLDivElement>(null)

  const { contains } = useFilter({ sensitivity: "base" })

  const { collection, filter } = useListCollection({
    initialItems: availableItems,
    itemToString: item => item.name,
    itemToValue: item => item.name,
    filter: contains,
  })

  // Use tanstack virtualizer to handle large lists efficiently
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
      value={item}
      onValueChange={e => {
        if (e.value[0]) {
          onEnter(e.value[0])
          setItem([])
        }
      }}
      inputBehavior="autocomplete"
      selectionBehavior="clear"
      variant="flushed"
    >
      <Combobox.Control>
        <Combobox.Input placeholder="Type to search" />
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
                        £{(item.pricePerUnit / 100).toFixed(2)} per {item.unit}
                      </Box>
                    </HStack>
                    <Combobox.ItemIndicator />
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

export default function ListCreator() {
  const [items, setItems] = useState<string[]>([])
  const router = useRouter()

  useEffect(createUID, [])

  const handleSubmit = (newItem: string) => {
    const trimmedItem = newItem.trim()
    setItems([...items, trimmedItem])
  }

  const handleFinalSubmit = () => {
    if (items.length > 0) {
      const productsParam = items.map(item => `${encodeURIComponent(item)}`).join(",")

      router.push(`/shopping-list?products=${productsParam}`)
    }
  }

  const handleCreateBasket = () => {
    if (items.length === 0) return

    // Create a comma-separated list of product names
    const productsParam = items.map(item => encodeURIComponent(item)).join(",")
    router.push(`/create-basket?products=${productsParam}`)
  }

  return (
    <VStack width={"100%"}>
      <Flex justify="space-between" align="center" width="100%" mb="4">
        <Heading size="2xl">Create Shopping List</Heading>
        <Icon
          as={ShoppingCartIcon}
          boxSize={6}
          color="gray.600"
          onClick={() => router.push("/my-baskets")}
          cursor="pointer"
        />
      </Flex>

      <Card.Root p={"4"} width={"100%"}>
        <InputBox onEnter={handleSubmit} />
      </Card.Root>

      <Card.Root width={"100%"} p={"4"}>
        <Card.Title>Your Items ({items.length})</Card.Title>

        <Card.Body>
          {items.length === 0 ? (
            <Text>No items yet. Add some above!</Text>
          ) : (
            <List.Root>
              {items.map(item => (
                <List.Item key={item} display="flex" alignItems="center">
                  <Box flex="1" mr="4">
                    {item}
                  </Box>
                  <Icon
                    as={ImCross}
                    onClick={() => {
                      setItems(items.filter(i => i !== item))
                    }}
                  />
                </List.Item>
              ))}
            </List.Root>
          )}
        </Card.Body>
      </Card.Root>

      <Button colorScheme="green" onClick={handleFinalSubmit} width="100%" mb={4} disabled={items.length === 0}>
        Submit Shopping List
      </Button>
      <Button colorScheme="blue" onClick={handleCreateBasket} width="100%" mb={4}>
        Create Basket
      </Button>

      <Link href="/">
        <HomeIcon fontSize="large" />
      </Link>
    </VStack>
  )
}
