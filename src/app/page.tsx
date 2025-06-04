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
} from "@chakra-ui/react"
import { Combobox, Icon } from "@chakra-ui/react"
import HomeIcon from "@mui/icons-material/Home"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"
import { ImCross } from "react-icons/im"

const createUID = () => {
  if (!localStorage.uid) {
    localStorage.uid = Math.round(Math.random() * 1000000)
  }
}

const InputBox = ({ onEnter }: { onEnter: (value: string) => void }) => {
  const availableItems = useAvailableItems()
  const [item, setItem] = useState<string[]>([])
  const { contains } = useFilter({ sensitivity: "base" })

  const { collection, filter } = useListCollection({
    initialItems: availableItems,
    itemToString: item => item.name,
    itemToValue: item => item.name,
    filter: contains,
  })

  return (
    <Combobox.Root
      size="lg"
      collection={collection}
      onInputValueChange={e => filter(e.inputValue)}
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
          <Combobox.Content>
            <Combobox.Empty>No items found</Combobox.Empty>
            {collection.items
              .sort((a, b) => a.name.length - b.name.length)
              .map((item, key) => (
                <Combobox.Item item={item} key={key}>
                  <HStack width="100%" justifyContent="space-between">
                    <Combobox.ItemText>{item.name}</Combobox.ItemText>
                    <Box color="gray.500" fontSize="sm">
                      £{(item.pricePerUnit / 100).toFixed(2)} per {item.unit}
                    </Box>
                  </HStack>
                  <Combobox.ItemIndicator />
                </Combobox.Item>
              ))}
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

  return (
    <VStack width={"100%"}>
      <Heading size="2xl">Create Shopping List</Heading>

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
                  <Box
                    cursor="pointer"
                    onClick={() => {
                      setItems(items.filter(i => i !== item))
                    }}
                  >
                    <Icon>
                      <ImCross />
                    </Icon>
                  </Box>
                </List.Item>
              ))}
            </List.Root>
          )}
        </Card.Body>
      </Card.Root>

      <Button onClick={handleFinalSubmit} disabled={items.length === 0} size={"2xl"}>
        Submit Shopping List
      </Button>

      <Link href="/">
        <HomeIcon fontSize="large" />
      </Link>
    </VStack>
  )
}
