"use client"

import { Category, ShoppingList } from "@/../generated/prisma"
import getShoppingLists from "@/actions/getShoppingLists"

import { Box, Button, Card, HStack, Heading, Icon, Spinner, Stack, Text, VStack } from "@chakra-ui/react"
import NextLink from "next/link"
import { useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"
import { FaHome, FaList } from "react-icons/fa"

type ShoppingListWithCategories = ShoppingList & {
  categories: Category[]
}

function SavedList({ list }: { list: ShoppingListWithCategories }) {
  return (
    <Card.Root rounded="xl">
      <Card.Header fontWeight="semibold">{list.name || "Untitled List"}</Card.Header>
      <Card.Body p={6}>
        {list.description && <Card.Description mb={4}>{list.description}</Card.Description>}
        <VStack align="stretch">
          <Stack borderWidth="2px" rounded="md">
            <Box roundedTop={"sm"} background={"bg.muted"} p={2}>
              Items
            </Box>
            {list.categories.length > 0 ? (
              list.categories.map(category => (
                <Box p={2} key={category.id}>{category.name.split("_")[0]}</Box>
              ))
            ) : (
              <Box p={4} textAlign="center">
                No items in this list
              </Box>
            )}
          </Stack>

          <Box mt={3} pt={2} borderTopWidth="1px">
            <Text fontSize="xs" color="gray.500">
              Created: {new Date(list.createdAt).toLocaleDateString()}
            </Text>
          </Box>
        </VStack>
      </Card.Body>
    </Card.Root>
  )
}

export default function SavedLists() {
  const [savedLists, setSavedLists] = useState<ShoppingListWithCategories[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchSavedLists = async () => {
      try {
        const userId = localStorage.getItem("uid")
        if (!userId) {
          router.push("/")
          return
        }

        const lists = await getShoppingLists(parseInt(userId, 10))
        setSavedLists(lists)
      } catch (error) {
        console.error("Error fetching saved lists:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchSavedLists()
  }, [router])

  if (loading) {
    return (
      <VStack p={8} align="center" justify="center" minH="60vh">
        <Spinner size="xl" />
        <Text>Loading your shopping lists...</Text>
      </VStack>
    )
  }

  return (
    <VStack p={6} gap={6} align="stretch" maxW="800px" mx="auto">
      <HStack w="100%" mb={4}>
        <NextLink href="/" passHref>
          <Button as="a" variant="ghost" aria-label="Home">
            <Icon as={FaHome} mr={2} /> Home
          </Button>
        </NextLink>
        <Heading size="lg">My Saved Lists</Heading>
      </HStack>

      {savedLists.length === 0 ? (
        <Card.Root>
          <Card.Body textAlign="center" py={12}>
            <VStack gap={4}>
              <Box bg="blue.50" p={4} borderRadius="full" display="inline-flex" mb={2}>
                <Icon as={FaList} color="blue.500" boxSize={6} />
              </Box>
              <VStack gap={2}>
                <Text fontSize="lg" fontWeight="medium" color="gray.700">
                  No saved lists yet
                </Text>
                <Text color="gray.500" maxW="md" mx="auto">
                  Your shopping lists will appear here once you create one.
                </Text>
              </VStack>
            </VStack>
          </Card.Body>
        </Card.Root>
      ) : (
        <VStack gap={4} align="stretch">
          {savedLists.map(list => (
            <SavedList key={list.id} list={list} />
          ))}
        </VStack>
      )}
    </VStack>
  )
}
