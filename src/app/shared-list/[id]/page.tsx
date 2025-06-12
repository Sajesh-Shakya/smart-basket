"use client"

import assignCategory from "@/actions/assignCategory"
import getSharedList from "@/actions/getSharedList"

import {
  Box,
  Button,
  Clipboard,
  Container,
  Flex,
  Heading,
  IconButton,
  Input,
  InputGroup,
  Spinner,
  Text,
  VStack,
} from "@chakra-ui/react"
import { useEffect, useState } from "react"

type ListItems = {
  [id: number]: { categoryName: string; assignee: string | null }
}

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

export default function SharedListPage({ params }: { params: { id: string } }) {
  const listId = params.id
  const [items, setItems] = useState<ListItems>([])
  const [loading, setLoading] = useState(true)
  const [isOwner, setIsOwner] = useState(false)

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
    setUserName()
  }, [])

  const assignItem = (itemId: number) => {
    // Update the database with the new assignment
    assignCategory(itemId, localStorage.getItem("userName")!)
  }

  const confirmAssignments = () => {
    // In a real app, this would send the final assignments to your backend
    alert("Assignments confirmed! Your item assignments have been saved.")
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

        <Button size="lg" mt={4} onClick={confirmAssignments}>
          Confirm assignments
        </Button>
      </VStack>
    </Container>
  )
}
