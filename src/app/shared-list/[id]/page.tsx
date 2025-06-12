"use client"

import assignCategory from "@/actions/assignCategory"
import getSharedList from "@/actions/getSharedList"

import {
  Alert,
  Box,
  Button,
  Clipboard,
  Container,
  Flex,
  Heading,
  Icon,
  IconButton,
  Input,
  InputGroup,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react"
import { createClient } from "@supabase/supabase-js"
import { useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"
import { FaArrowRight } from "react-icons/fa"

type ListItems = {
  [id: number]: { categoryName: string; assignee: string | null }
}

const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNwdXlnanp0dm9pb2VxbmJteW9yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk2NTY4MDAsImV4cCI6MjA2NTIzMjgwMH0.PLWpsqPBmE2utZnXo4QF8D-BdLCSFYV9aemgS2QY-2g"

const ClipboardIconButton = () => {
  return (
    <Clipboard.Trigger asChild>
      <IconButton variant="surface" size="xs" me="-2">
        <Clipboard.Indicator />
      </IconButton>
    </Clipboard.Trigger>
  )
}

const setUserName = () => {
  if (localStorage.getItem("userName")) return
  let name = null
  while (!name) {
    name = prompt("Please enter your name to assign items:")
  }
  localStorage.setItem("userName", name)
}

export default function SharedListPage({ params }: { params: Promise<{ id: string }> }) {
  const listId = React.use(params).id
  const [items, setItems] = useState<ListItems>([])
  const [loading, setLoading] = useState(true)
  const [isOwner, setIsOwner] = useState(false)
  const [myItems, setMyItems] = useState<string[]>([])
  const router = useRouter()

  const supabaseUrl = "https://spuygjztvoioeqnbmyor.supabase.co/"
  const supabase = createClient(supabaseUrl, supabaseKey)

  // Fetch list data
  useEffect(() => {
    async function fetchList() {
      const sharedList = await getSharedList(listId)
      setIsOwner(sharedList?.ownerId === parseInt(localStorage.getItem("uid")!))

      if (sharedList) {
        const formattedItems = sharedList.claimedCategories.reduce((acc, item) => {
          acc[item.id] = {
            categoryName: item.category.name,
            assignee: item.name || null,
          }
          return acc
        }, {} as ListItems)

        setItems(formattedItems)
      } else {
        console.error("Shared list not found")
      }

      setLoading(false)
    }

    fetchList()
  }, [listId])

  useEffect(() => {
    const channel = supabase
      .channel("claimed-shared-categories-channel")
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "ClaimedSharedCategory",
          filter: `sharedListId=eq.${listId}`,
        },
        payload => {
          const updatedItem = payload.new
          setItems(prevItems => {
            const prevItem = prevItems[updatedItem.id]
            return {
              ...prevItems,
              [updatedItem.id]: {
                categoryName: prevItem.categoryName,
                assignee: updatedItem.name || null,
              },
            }
          })
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [listId, supabase])

  useEffect(() => {
    setUserName()
  }, [])

  useEffect(() => {
    const mySelectedItems = Object.values(items)
      .filter(item => item.assignee === localStorage.getItem("userName"))
      .map(item => item.categoryName)
    setMyItems(mySelectedItems)
  }, [items])

  const assignItem = (itemId: number) => {
    // Update the database with the new assignment
    assignCategory(itemId, localStorage.getItem("userName")!)
  }

  const continueSubmit = () => {
    if (myItems.length > 0) {
      const productsParam = myItems.map(item => `${encodeURIComponent(item)}`).join(",")
      router.push(`/customise-list?products=${productsParam}`)
    }
  }

  return loading ? (
    <VStack>
      <Spinner />
      <Text>Loading...</Text>
    </VStack>
  ) : (
    <Container maxW="container.md" py={8}>
      <VStack gap={6} align="stretch">
        <Heading size="xl" textAlign="center">
          Distribute Items
        </Heading>

        <VStack gap={4} align="stretch">
          {Object.entries(items).map(([id, { categoryName, assignee }]) => (
            <Box key={id} p={4} borderWidth="1px" borderRadius="md">
              <Flex justifyContent="space-between" alignItems="center">
                <Text fontSize="lg">{categoryName}</Text>
                {assignee ? (
                  <Box px={4} py={1} borderRadius="md">
                    {assignee}
                  </Box>
                ) : (
                  <Button size="sm" onClick={() => assignItem(parseInt(id))}>
                    Assign to me
                  </Button>
                )}
              </Flex>
            </Box>
          ))}
        </VStack>

        {isOwner && (
          <Box mt={6}>
            <Heading size="md" mb={2}>
              Send to friends
            </Heading>
            <Clipboard.Root value={document.location.href}>
              <Clipboard.Label textStyle="label">Copy this link and send to group members</Clipboard.Label>
              <InputGroup endElement={<ClipboardIconButton />}>
                <Clipboard.Input asChild>
                  <Input />
                </Clipboard.Input>
              </InputGroup>
            </Clipboard.Root>
          </Box>
        )}

        <Button
          onClick={continueSubmit}
          disabled={myItems.length === 0}
          size={"xl"}
          variant="subtle"
          colorPalette={"blue"}
        >
          Continue
          <Icon>
            <FaArrowRight />
          </Icon>
        </Button>

        {myItems.length === 0 && (
          <Alert.Root status="info" title="No items selected">
            <Alert.Indicator />
            <Alert.Title>You need to select some items to carry on</Alert.Title>
          </Alert.Root>
        )}
      </VStack>
    </Container>
  )
}
