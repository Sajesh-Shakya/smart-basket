"use client"

import { Category } from "@/../generated/prisma"
import createShoppingList from "@/actions/createShoppingList"
import { getUid } from "@/utils/uid"

import { Box, Button, Heading, Input, Text, Textarea } from "@chakra-ui/react"
import { useRouter, useSearchParams } from "next/navigation"
import React, { useCallback, useEffect, useState } from "react"

export default function CreateBasket() {
  const router = useRouter()
  const [listName, setListName] = useState("")
  const [description, setDescription] = useState("")
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([])

  const searchParams = useSearchParams()

  const fetchCategories = useCallback(async () => {
    const namesParam = searchParams.get("products")
    if (!namesParam) return

    const names = namesParam
      .split(",")
      .map(name => decodeURIComponent(name).trim())
      .filter(Boolean)
    if (names.length === 0) return

    try {
      const response = await fetch('/api/categories?names=' + names.join(','))
      const existingCategories: Category[] = await response.json()
      setCategories(existingCategories)
      // Set the IDs of all categories as selected
      setSelectedCategoryIds(existingCategories.map(cat => cat.id))
    } catch (error) {
      console.error("Error fetching categories:", error)
    }
  }, [searchParams])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!listName.trim() || selectedCategoryIds.length === 0) return

    try {
      const uid = getUid()
      if (!uid) return

      const list = await createShoppingList(uid, listName, description || null, categories.map(cat => cat.name))
      console.log("Shopping list created successfully:", list)
      router.push("/my-shopping-lists")
    } catch (err) {
      console.error("Error creating shopping list:", err)
    }
  }

  return (
    <Box width="100%" p={8}>
      <Heading size="2xl" mb={8}>
        Create New Shopping List
      </Heading>

      <Box width="100%" p={6}>
        <form onSubmit={handleSubmit}>
          <Box mb={4}>
            <Text mb={2}>List Name</Text>
            <Input
              value={listName}
              onChange={e => setListName(e.target.value)}
              placeholder="Enter list name"
              mb={4}
            />
          </Box>

          <Box mb={4}>
            <Text mb={2}>Description (Optional)</Text>
            <Textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Enter a description for your list"
              mb={4}
            />
          </Box>

          <Button
            type="submit"
            colorScheme="blue"
            width="100%"
            mt={4}
            disabled={!listName.trim() || selectedCategoryIds.length === 0}
          >
            Create Shopping List
          </Button>
        </form>
      </Box>
    </Box>
  )
}
