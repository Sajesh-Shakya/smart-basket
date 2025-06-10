import { getAllCategories } from "@/actions/categories"

import { Button, CloseButton, Dialog, HStack, Portal, Textarea } from "@chakra-ui/react"
import React, { useState } from "react"

interface InputListProps {
  setItems: React.Dispatch<React.SetStateAction<string[]>>
  closeDialog: () => void
}

export const InputList = ({ setItems, closeDialog }: InputListProps) => {
  const [text, setText] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  const processText = async (text: string) => {
    setIsProcessing(true)

    try {
      // Fetch all categories from the database
      const categories = await getAllCategories()

      if (!categories || categories.length === 0) {
        throw new Error("No categories found in the database")
      }

      // Process text - split into items (comma or newline separated)
      const items = text.split(/[\n,]+/).map(item => item.trim().toLowerCase())

      // Find matching categories for each item (exact match)
      const matchedCategories = items.flatMap(item => {
        return categories.filter(category => category.toLowerCase() === item)
      })

      // Remove duplicates and sort by category name
      const uniqueItems = [...new Set(matchedCategories)].sort()

      // Add matched categories to the items list
      setItems(prevItems => [...new Set([...prevItems, ...uniqueItems])])
    } catch (error) {
      console.error("Error processing text:", error)
      alert(`Error: ${error instanceof Error ? error.message : "Failed to process text"}`)
    } finally {
      setIsProcessing(false)
      closeDialog()
    }
  }

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value)
  }

  const handleProcess = () => {
    if (text.trim()) {
      processText(text)
    }
  }

  return (
    <Portal>
      <Dialog.Backdrop />
      <Dialog.Positioner>
        <Dialog.Content m={"8"}>
          <Dialog.Header>
            <Dialog.Title>Enter List</Dialog.Title>
            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Header>
          <Dialog.Body>
            <Textarea
              value={text}
              onChange={handleTextChange}
              placeholder="Enter your shopping list here..."
              height="200px"
              resize="vertical"
              mb={4}
            />
            <HStack>
              <Button colorScheme="blue" onClick={handleProcess} loading={isProcessing} disabled={!text.trim()}>
                Process Text
              </Button>
            </HStack>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Positioner>
    </Portal>
  )
}
