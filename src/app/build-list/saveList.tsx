import saveShoppingList from "@/actions/saveShoppingList"

import { Card, CardBody } from "@chakra-ui/card"
import { FormControl, FormLabel } from "@chakra-ui/form-control"
import { Button, CloseButton, Dialog, Input, Portal, Textarea, VStack } from "@chakra-ui/react"
import React, { useState } from "react"

interface SaveListProps {
  closeDialog: () => void
  products: string[]
}

export default function SaveList({ closeDialog, products }: SaveListProps) {
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      // Get user ID from localStorage
      const userId = localStorage.getItem("uid")
      if (!userId) {
        alert("You are not authenticated. Please log in.")
        window.location.href = "/"
        return
      }

      // Save the shopping list using Prisma
      await saveShoppingList({
        name: name.trim(),
        description: description.trim(),
        products,
        userId: parseInt(userId, 10),
      })
      setLoading(false)

      closeDialog()
    } catch (error) {
      console.error("Error saving list:", error)
      alert("Failed to save shopping list. Please try again.")
    }
  }

  return (
    <Portal>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content m={"8"}>
          <Dialog.Header>
            <Dialog.Title>Save Shopping List</Dialog.Title>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Header>
          <Dialog.Body>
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

                  <Button
                    type="submit"
                    size="lg"
                    colorPalette={"blue"}
                    disabled={!name.trim()}
                    loading={loading}
                    loadingText={"Saving..."}
                  >
                    Save List
                  </Button>
                </VStack>
              </CardBody>
            </Card>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Positioner>
    </Portal>
  )
}
