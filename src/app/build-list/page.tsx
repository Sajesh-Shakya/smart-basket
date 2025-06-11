"use client"

import { InputBox } from "@/app/build-list/inputBox"
import { InputList } from "@/app/build-list/inputList"
import SaveList from "@/app/build-list/saveList"
import JourneySteps from "@/components/journeySteps"
import { addCategory, fetchCategories, removeCategory } from "@/helpers/localListFunctions"

import { StackDivider } from "@chakra-ui/layout"
import { Box, Button, Dialog, Group, Heading, Icon, IconButton, List, Text, VStack } from "@chakra-ui/react"
import { useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"
import { FaArrowRight, FaClipboard, FaSave, FaTrash } from "react-icons/fa"

export default function BuildList() {
  const [products, setProducts] = useState<string[]>([])
  const [listInputOpen, setListInputOpen] = useState(false)
  const [saveListOpen, setSaveListOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Check for initial categories in local storage
    const initialCategories = Object.keys(fetchCategories())
    setProducts(initialCategories)
  }, [])

  const enterItem = (item: string) => {
    if (!item.trim()) return // Ignore empty input

    addCategory(item.trim()) // Save the item in local storage
    setProducts(prev => [...new Set([...prev, item.trim()])])
  }

  const removeItem = (item: string) => {
    setProducts(prev => prev.filter(i => i !== item))
    removeCategory(item) // Remove the item from local storage
  }

  const continueToCustomise = () => {
    if (products.length > 0) {
      router.push("/customise-list")
    }
  }

  return (
    <VStack w="100%" align={"stretch"}>
      <JourneySteps step={1} />
      <Heading size="2xl" alignSelf={"center"}>
        Build Your List
      </Heading>

      <VStack p={"4"} align={"stretch"}>
        <Heading>Your Items ({products.length})</Heading>

        <Group>
          <InputBox onEnter={enterItem} items={products} />
          <Dialog.Root placement="center" open={listInputOpen} onOpenChange={e => setListInputOpen(e.open)}>
            <InputList setItems={setProducts} closeDialog={() => setListInputOpen(false)} />
            <Dialog.Trigger asChild>
              <IconButton aspectRatio={"square"} variant={"outline"}>
                <Icon>
                  <FaClipboard />
                </Icon>
              </IconButton>
            </Dialog.Trigger>{" "}
          </Dialog.Root>
        </Group>

        <StackDivider />

        {products.length === 0 ? (
          <Text>No items yet. Add some above!</Text>
        ) : (
          <List.Root>
            {products.map(item => (
              <List.Item key={item} display="flex" alignItems="center">
                <Box flex="1" mr="4">
                  {item}
                </Box>
                <Box cursor="pointer" onClick={() => removeItem(item)}>
                  <Icon>
                    <FaTrash />
                  </Icon>
                </Box>
              </List.Item>
            ))}
          </List.Root>
        )}
      </VStack>

      <Dialog.Root placement="center" open={saveListOpen} onOpenChange={e => setSaveListOpen(e.open)}>
        <SaveList closeDialog={() => setSaveListOpen(false)} products={products} />
        <Dialog.Trigger asChild>
          <Button disabled={products.length === 0} onClick={() => setSaveListOpen(true)} size={"xl"}>
            Save for later
            <Icon>
              <FaSave />
            </Icon>
          </Button>
        </Dialog.Trigger>{" "}
      </Dialog.Root>

      <Button
        disabled={products.length === 0}
        onClick={continueToCustomise}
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
  )
}
