"use client"

import { validateItemExists } from "@/actions/checkItem"

import { Box, Button, Card, Flex, Group, Heading, Input, List, Text, VStack } from "@chakra-ui/react"
import { Icon } from "@chakra-ui/react"
import HomeIcon from "@mui/icons-material/Home"
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React, { useEffect, useState } from "react"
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

export default function ListCreator() {
  const [items, setItems] = useState<string[]>([])
  const [newItem, setNewItem] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const router = useRouter()

  useEffect(createUID, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const trimmedItem = newItem.trim()

    if (trimmedItem !== "") {
      setIsValidating(true)
      setError(null)

      try {
        // Check if item exists in the database
        const result = await validateItemExists(trimmedItem)

        if (!result.exists) {
          setError(`"${trimmedItem}" is not available in our database.`)
        } else {
          // Item exists, add to list
          setItems([...items, trimmedItem])
          setNewItem("")
        }
      } catch (err) {
        console.error("Error validating item:", err)
        setError("Error checking item availability")
      } finally {
        setIsValidating(false)
      }
    }
  }

  // Update the Enter key handler to use the same logic
  const handleKeyDown = async (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault()
      await handleSubmit(e as unknown as React.FormEvent)
    }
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
        <Group>
          <Input
            type="text"
            placeholder="Enter item name"
            value={newItem}
            onChange={e => setNewItem(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <Button onClick={handleSubmit}>{isValidating ? "Checking..." : "+"}</Button>
        </Group>
        {error && <Text>{error}</Text>}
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
      <Button colorScheme="blue" onClick={handleCreateBasket} width="100%">
        Create Basket
      </Button>

      <Link href="/">
        <HomeIcon fontSize="large" />
      </Link>
    </VStack>
  )
}
