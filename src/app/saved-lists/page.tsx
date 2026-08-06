"use client"

import { Category, ShoppingList } from "@/../generated/prisma"
import getShoppingLists from "@/actions/getShoppingLists"

import { Alert, Box, Button, Card, Flex, Heading, Spinner, Stack, Text, VStack } from "@chakra-ui/react"
import { createClient } from "@supabase/supabase-js"
import { useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"

const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNwdXlnanp0dm9pb2VxbmJteW9yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDk2NTY4MDAsImV4cCI6MjA2NTIzMjgwMH0.PLWpsqPBmE2utZnXo4QF8D-BdLCSFYV9aemgS2QY-2g"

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
                <Box p={2} key={category.id}>
                  {category.name.split("_")[0]}
                </Box>
              ))
            ) : (
              <Box p={4} textAlign="center">
                No items in this list
              </Box>
            )}
          </Stack>

          <Flex mt={3} pt={2} borderTopWidth="1px" justify="space-between" align="center">
            <Text fontSize="xs" color="gray.500">
              Created: {new Date(list.createdAt).toLocaleDateString()}
            </Text>
          </Flex>
          <Button
            colorScheme="blue"
            onClick={() => {
              // Get all category names from the list
              const categoryNames = list.categories.map(category => category.name.split("_")[0]).filter(Boolean)

              if (categoryNames.length > 0) {
                // Encode the category names for URL
                const encodedItems = encodeURIComponent(categoryNames.join(","))
                // Redirect to home with items as URL parameter
                window.location.href = `/customise-list?products=${encodedItems}`
              } else {
                // If no categories, just go to home
                window.location.href = "/"
              }
            }}
          >
            Import to Current List
          </Button>
        </VStack>
      </Card.Body>
    </Card.Root>
  )
}

export default function SavedLists() {
  const [savedLists, setSavedLists] = useState<ShoppingListWithCategories[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const supabaseUrl = "https://spuygjztvoioeqnbmyor.supabase.co"
  const supabase = createClient(supabaseUrl, supabaseKey)

  useEffect(() => {
    const channel = supabase
      .channel("shopping-lists-channel")
      .on(
        // @ts-expect-error supabase typings for postgres_changes are not aligned with this channel callback
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "ShoppingList",
        },
        payload => {
          alert("New shopping list added with name " + (payload.new as ShoppingList).name)
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [supabase])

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
      <Heading w="100%" mb={4} size="2xl" textAlign="center">
        My Saved Lists
      </Heading>

      {savedLists.length === 0 ? (
        <Alert.Root status="info">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Title fontWeight="bold">No saved lists yet</Alert.Title>
            <Alert.Description>Your shopping lists will appear here once you create one.</Alert.Description>
          </Alert.Content>
        </Alert.Root>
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
