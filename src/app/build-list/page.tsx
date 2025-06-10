"use client"

import { InputBox } from "@/app/build-list/inputBox"
import { InputList } from "@/app/build-list/inputList"
import JourneySteps from "@/components/journeySteps"

import { StackDivider } from "@chakra-ui/layout"
import { Box, Button, Dialog, Group, Heading, Icon, IconButton, List, Text, VStack } from "@chakra-ui/react"
import { useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"
import { FaArrowRight, FaClipboard, FaSave, FaTrash } from "react-icons/fa"

const createUID = () => {
  if (!localStorage.uid) {
    localStorage.uid = Math.round(Math.random() * 1000000)
  }
}

export default function BuildList() {
  const [items, setItems] = useState<string[]>([])
  const [listInputOpen, setListInputOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    createUID()
    // Check for initial items in URL
    const params = new URLSearchParams(window.location.search)
    const initialItems = params.get("initialItems")
    if (initialItems) {
      const decodedItems = decodeURIComponent(initialItems).split(",")
      setItems(prevItems => [...new Set([...prevItems, ...decodedItems])])
      // Clean up URL
      const newUrl = new URL(window.location.href)
      newUrl.searchParams.delete("initialItems")
      window.history.replaceState({}, "", newUrl.toString())
    }
  }, [])

  const enterItem = (value: string | string[]) => {
    const items = Array.isArray(value)
      ? value
      : value
          .split(/[,\n]+/)
          .map(item => item.trim())
          .filter(item => item.length > 0)

    setItems(prev => [...new Set([...prev, ...items])])
  }

  const submitToPage = (page: string) => {
    if (items.length > 0) {
      const productsParam = items.map(item => `${encodeURIComponent(item)}`).join(",")
      router.push(`/${page}?products=${productsParam}`)
    }
  }

  return (
    <Dialog.Root placement="center" open={listInputOpen} onOpenChange={e => setListInputOpen(e.open)}>
      <InputList setItems={setItems} closeDialog={() => setListInputOpen(false)} />
      <VStack w="100%" align={"stretch"}>
        <JourneySteps step={1} />
        <Heading size="2xl" alignSelf={"center"}>
          Build Your List
        </Heading>

        <VStack p={"4"} align={"stretch"}>
          <Heading>Your Items ({items.length})</Heading>

          <Group>
            <InputBox onEnter={enterItem} items={items} />
            <Dialog.Trigger asChild>
              <IconButton aspectRatio={"square"} variant={"outline"}>
                <Icon>
                  <FaClipboard />
                </Icon>
              </IconButton>
            </Dialog.Trigger>
          </Group>

          <StackDivider />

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
                      <FaTrash />
                    </Icon>
                  </Box>
                </List.Item>
              ))}
            </List.Root>
          )}
        </VStack>

        <Button disabled={items.length === 0} onClick={() => submitToPage("create-list")} size={"xl"}>
          Save for later
          <Icon>
            <FaSave />
          </Icon>
        </Button>
        <Button
          disabled={items.length === 0}
          onClick={() => submitToPage("customise-list")}
          size={"xl"}
          variant="subtle"
          colorPalette={"blue"}
        >
          Continue
          <Icon>
            <FaArrowRight />
          </Icon>
        </Button>
      </VStack>
    </Dialog.Root>
  )
}
