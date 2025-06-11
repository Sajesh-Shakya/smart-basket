"use client"

import { getAllCategories } from "@/actions/categories"
import { setCategories } from "@/helpers/localListFunctions"

import { Box, Button, Card, FileUpload, Group, Heading, Text, Textarea, VStack } from "@chakra-ui/react"
import { useRouter } from "next/navigation"
import React, { useState } from "react"
import { FaFileUpload } from "react-icons/fa"
import { createWorker } from "tesseract.js"

interface ProcessedTextState {
  raw: string
  processed: string
  unprocessed: string
  isProcessing: boolean
  isProcessingAI: boolean
}

export default function ImportList() {
  const router = useRouter()

  const [text, setText] = useState<ProcessedTextState>({
    raw: "",
    processed: "",
    unprocessed: "",
    isProcessing: false,
    isProcessingAI: false,
  })

  const updateTextState = (updates: Partial<ProcessedTextState>) => {
    setText(prev => ({ ...prev, ...updates }))
  }

  const processText = async (textToProcess: string) => {
    if (!textToProcess.trim()) return

    updateTextState({ isProcessingAI: true })

    try {
      const categories = await getAllCategories()
      if (!categories || categories.length === 0) {
        throw new Error("No categories found in the database")
      }

      const categoryNames = categories.map(category => category.toLowerCase())
      const items = textToProcess
        .toLowerCase()
        .split(/[\s,]+/)
        .filter(Boolean)

      const { matched, unmatched } = items.reduce<{ matched: string[]; unmatched: string[] }>(
        (acc, item) => {
          if (categoryNames.includes(item)) {
            acc.matched.push(item)
          } else {
            acc.unmatched.push(item)
          }
          return acc
        },
        { matched: [], unmatched: [] },
      )

      // Add newly matched items to processed
      const newProcessed = [...new Set([...text.processed.split(/[,\s]+/).filter(Boolean), ...matched])].join(", ")

      // Update state with new processed items and unprocessed text
      updateTextState({
        processed: newProcessed,
        unprocessed: unmatched.join(", "),
        isProcessingAI: false,
      })
    } catch (error) {
      console.error("Error processing text:", error)
      alert(`Error: ${error instanceof Error ? error.message : "Failed to process text"}`)
      updateTextState({ isProcessingAI: false })
    }
  }

  const processImage = async (imageFile: File) => {
    updateTextState({
      isProcessing: true,
      raw: "",
      processed: "",
    })

    const worker = await createWorker("eng")

    try {
      // Step 1: Extract text from image
      const ret = await worker.recognize(imageFile)
      const extractedText = ret.data.text

      // Store extracted text internally and start AI processing
      updateTextState({ isProcessingAI: true })

      // Process with AI
      await processTextWithAI(extractedText)
    } catch (error) {
      console.error("Error during OCR:", error)
      alert("Error processing image. Please try again.")
    } finally {
      updateTextState({ isProcessing: false })
      await worker.terminate()
    }
  }

  const handleFileChange = (file: File) => {
    if (!file) return

    updateTextState({ raw: "", processed: "" })
    processImage(file)
  }

  const processTextWithAI = async (extractedText: string) => {
    if (!extractedText.trim()) {
      updateTextState({ isProcessingAI: false })
      return
    }

    // Initialize with empty processed and unprocessed states
    updateTextState({
      raw: extractedText,
      processed: "",
      unprocessed: "",
      isProcessingAI: true,
    })

    // Process the extracted text
    await processText(extractedText)
  }

  const createShoppingList = () => {
    if (!text.processed.trim()) {
      alert("Please process the text first")
      return
    }

    const items = text.processed
      .split(",")
      .map(item => item.trim())
      .filter(Boolean)

    if (items.length > 0) {
      // Save products to local storage and navigate to build list page
      const categories = Object.fromEntries(items.map(item => [item.toLowerCase(), null]))
      setCategories(categories)
      router.push("/build-list")
    }
  }

  return (
    <VStack w={"100%"}>
      <Heading>Import Shopping List from Image</Heading>

      <Card.Root>
        <Card.Header>Upload an image of your shopping list</Card.Header>
        <Card.Body>
          <FileUpload.Root
            accept={["image/*"]}
            onFileAccept={details => {
              handleFileChange(details.files[0])
            }}
          >
            <FileUpload.HiddenInput />
            <FileUpload.Trigger asChild>
              <Button
                variant="outline"
                size="sm"
                loading={text.isProcessing || text.isProcessingAI}
                loadingText="Processing..."
              >
                <FaFileUpload /> Upload file
              </Button>
            </FileUpload.Trigger>
          </FileUpload.Root>
          {(text.processed || text.unprocessed) && (
            <VStack align="stretch" gap={4} mt={4}>
              {text.processed && (
                <Box>
                  <Heading size="md" mb={2}>
                    Recognized Items:
                  </Heading>
                  <Textarea
                    value={text.processed}
                    onChange={e => updateTextState({ processed: e.target.value })}
                    placeholder="Recognized items will appear here..."
                    mb={4}
                  />
                </Box>
              )}

              {text.unprocessed && (
                <Box>
                  <Heading size="md" mb={2}>
                    Unrecognized Items:
                  </Heading>
                  <Text color="red.500" mb={2}>
                    Couldn&apos;t recognize the items below. Please check and correct them:
                  </Text>
                  <Textarea
                    value={text.unprocessed}
                    onChange={e => updateTextState({ unprocessed: e.target.value })}
                    placeholder="Unrecognized items will appear here..."
                    mb={4}
                  />
                  <Button
                    onClick={() => processText(text.unprocessed)}
                    loading={text.isProcessingAI}
                    disabled={!text.unprocessed.trim()}
                    colorScheme="blue"
                    mb={4}
                  >
                    Retry Processing
                  </Button>
                </Box>
              )}

              <Group>
                <Button
                  onClick={() => updateTextState({ processed: "", unprocessed: "" })}
                  disabled={!text.processed && !text.unprocessed}
                >
                  Clear All
                </Button>
                <Button onClick={createShoppingList} disabled={!text.processed.trim()} colorScheme="green">
                  Create Shopping List
                </Button>
              </Group>
            </VStack>
          )}
        </Card.Body>
      </Card.Root>
    </VStack>
  )
}
