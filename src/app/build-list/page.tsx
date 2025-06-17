"use client"

import { createSharedList } from "@/actions/createSharedList"
import { InputBox } from "@/app/build-list/inputBox"
import { InputList } from "@/app/build-list/inputList"
import SaveList from "@/app/build-list/saveList"
import JourneySteps from "@/components/journeySteps"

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
  const [isGroup, setIsGroup] = useState<boolean>(false)
  const [loadingNext, setLoadingNext] = useState<boolean>(false)

  useEffect(() => {
    setIsGroup(localStorage.getItem("isGroup") === "true")

    // Check for initial products in URL
    const params = new URLSearchParams(window.location.search)
    const initialProducts = params.get("initialProducts")
    if (initialProducts) {
      const decodedItems = decodeURIComponent(initialProducts).split(",")
      setProducts(prevItems => [...new Set([...prevItems, ...decodedItems])])
      // Clean up URL
      const newUrl = new URL(window.location.href)
      newUrl.searchParams.delete("initialProducts")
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

    setProducts(prev => [...new Set([...prev, ...items])])
  }

  const continueSubmit = () => {
    if (products.length > 0) {
      const productsParam = products.map(item => `${encodeURIComponent(item)}`).join(",")
      router.push(`/customise-list?products=${productsParam}`)
    }
  }

  const handleDistributeToGroup = () => {
    if (products.length > 0) {
      setLoadingNext(true)
      createSharedList(products, parseInt(localStorage.getItem("uid")!))
        .then(listId => {
          router.push(`/shared-list/${listId}`)
        })
        .catch(error => {
          console.error("Error creating shared list:", error)
          alert("Failed to distribute list to group. Please try again.")
        })
    }
  }

  return (
    <VStack w="100%" align={"stretch"}>
      <JourneySteps step={1} journey={isGroup ? "group-host" : "single"} />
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
                <Box
                  cursor="pointer"
                  onClick={() => {
                    setProducts(products.filter(i => i !== item))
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

      <Dialog.Root placement="center" open={saveListOpen} onOpenChange={e => setSaveListOpen(e.open)}>
        <SaveList closeDialog={() => setSaveListOpen(false)} products={products} />
        <Dialog.Trigger asChild>
          <Button disabled={products.length === 0} onClick={() => setSaveListOpen(true)} size={"xl"}>
            Save for later
            <Icon>
              <FaSave />
            </Icon>
          </Button>
        </Dialog.Trigger>
      </Dialog.Root>

      {isGroup ? (
        <Button
          disabled={products.length === 0}
          onClick={handleDistributeToGroup}
          size={"xl"}
          variant="subtle"
          colorPalette={"blue"}
          loading={loadingNext}
          loadingText={"Creating shared list..."}
        >
          Distribute to Group
          <Icon>
            <FaArrowRight />
          </Icon>
        </Button>
      ) : (
        <Button
          disabled={products.length === 0}
          onClick={continueSubmit}
          size={"xl"}
          variant="subtle"
          colorPalette={"blue"}
        >
          Continue
          <Icon>
            <FaArrowRight />
          </Icon>
        </Button>
      )}
    </VStack>
  )
}
