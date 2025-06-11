import { getAllCategories } from "@/actions/categories"
import { setCategories } from "@/helpers/localListFunctions"

import { Box, Button, CloseButton, Dialog, HStack, Portal, Text, Textarea, VStack } from "@chakra-ui/react"
import React, { useState } from "react"

interface InputListProps {
  setItems: React.Dispatch<React.SetStateAction<string[]>>
  closeDialog: () => void
}

export const InputList = ({ setItems, closeDialog }: InputListProps) => {
  const [text, setText] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)
  const [unprocessedItems, setUnprocessedItems] = useState<string[]>([])
  const [hasProcessed, setHasProcessed] = useState(false)

  const processText = async (text: string) => {
    setIsProcessing(true)

    try {
      // Fetch all categories from the database
      const categories = await getAllCategories()

      if (!categories || categories.length === 0) {
        throw new Error("No categories found in the database")
      }

      // Process text - split into items (comma or newline separated)
      const items = text.split(/[\n,]+/).map(item => item.trim())
      const categoryNames = categories.map(category => category.toLowerCase())

      // Separate matched and unmatched items
      const { matched, unmatched } = items.reduce<{ matched: string[]; unmatched: string[] }>(
        (acc, item) => {
          if (!item) return acc // Skip empty items
          const lowerItem = item.toLowerCase()
          if (categoryNames.includes(lowerItem)) {
            acc.matched.push(item)
          } else {
            acc.unmatched.push(item)
          }
          return acc
        },
        { matched: [], unmatched: [] },
      )

      // Add matched categories to the items list
      if (matched.length > 0) {
        setItems(prevItems => {
          const newCategories = [...new Set([...prevItems, ...matched])]
          setCategories(Object.fromEntries(newCategories.map(category => [category.toLowerCase(), null]))) // Save to local storage
          return newCategories
        })
      }

      // Update unprocessed items
      setUnprocessedItems(unmatched)

      if (unmatched.length === 0) {
        closeDialog()
      } else {
        setHasProcessed(true)
        // Update text to only show unprocessed items
        setText(unmatched.join(", "))
      }
    } catch (error) {
      console.error("Error processing text:", error)
      alert(`Error: ${error instanceof Error ? error.message : "Failed to process text"}`)
    } finally {
      setIsProcessing(false)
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
            <VStack gap={4} align="stretch">
              <Textarea
                value={text}
                onChange={handleTextChange}
                placeholder="Enter your shopping list here..."
                height="200px"
                resize="vertical"
              />
              {hasProcessed && unprocessedItems.length > 0 && (
                <Box bg="red.50" p={4} borderRadius="md" borderWidth="1px" borderColor="red.200">
                  <Text color="red.600" mb={2}>
                    Could not process the following items. Please check and try again:
                  </Text>
                  <Text as="ul" pl={4} mt={2}>
                    {unprocessedItems.map((item, index) => (
                      <Text as="li" key={index}>
                        {item}
                      </Text>
                    ))}
                  </Text>
                </Box>
              )}
              <HStack>
                <Button colorScheme="blue" onClick={handleProcess} loading={isProcessing} disabled={!text.trim()}>
                  Process Text
                </Button>
              </HStack>
            </VStack>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog.Positioner>
    </Portal>
  )
}
