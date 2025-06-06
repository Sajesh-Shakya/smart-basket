"use client"

import saveShoppingList from "@/actions/saveShoppingList"

import { Card, CardBody } from "@chakra-ui/card"
import { FormControl, FormLabel } from "@chakra-ui/form-control"
import { Button, Heading, Input, Textarea, VStack } from "@chakra-ui/react"
import { useSearchParams } from "next/navigation"
import React, { useState } from "react"

export default function CreateList() {
  const searchParams = useSearchParams()
  const products = searchParams.get("products")
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const productList = products
        ? products.split(",").map(p => {
            try {
              return decodeURIComponent(p)
            } catch (error) {
              console.error("Error decoding product:", p, error)
              return p
            }
          })
        : []

      // Get user ID from localStorage
      const userId = localStorage.getItem("uid")
      if (!userId) {
        alert("You are not authenticated. Please log in.")
        window.location.href = "/"
        return
      }

      console.log(userId)

      // Save the shopping list using Prisma
      await saveShoppingList({
        name: name.trim(),
        description: description.trim(),
        products: productList,
        userId: parseInt(userId, 10),
      })

      console.log("List saved successfully")

      // Redirect to the saved lists page
      window.location.href = "/saved-lists"
    } catch (error) {
      console.error("Error saving list:", error)
      alert("Failed to save shopping list. Please try again.")
    }
  }

  return (
    <VStack width="100%">
      <Heading size="2xl">Save Shopping List</Heading>
      <Card p={6} maxWidth="sm">
        <CardBody>
          <VStack as="form" gap={4} onSubmit={handleSave} w="100%" alignItems={"stretch"}>
            <FormControl isRequired isInvalid={!name.trim()}>
              <FormLabel>List Name</FormLabel>
              <Input
                placeholder="E.g. Weekly Groceries"
                value={name}
                onChange={e => setName(e.target.value)}
                w={"100%"}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Description</FormLabel>
              <Textarea
                placeholder="Add a description (optional)"
                value={description}
                onChange={e => setDescription(e.target.value)}
                rows={4}
                w={"100%"}
              />
            </FormControl>

            <Button type="submit" size="lg" colorPalette={"blue"} disabled={!name.trim()}>
              Save List
            </Button>
          </VStack>
        </CardBody>
      </Card>
    </VStack>
  )
}
