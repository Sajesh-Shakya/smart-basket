"use client"

import { getAllCategories } from "@/actions/categories"

import { Button, Card, FileUpload, Group, Heading, Textarea, VStack } from "@chakra-ui/react"
import { useRouter } from "next/navigation"
import React, { useState } from "react"
import { FaFileUpload } from "react-icons/fa"
import { createWorker } from "tesseract.js"

interface ProcessedTextState {
  raw: string
  processed: string
  isProcessing: boolean
  isProcessingAI: boolean
}

export default function ImportList() {
  const router = useRouter()

  const [text, setText] = useState<ProcessedTextState>({
    raw: "",
    processed: "",
    isProcessing: false,
    isProcessingAI: false,
  })

  const updateTextState = (updates: Partial<ProcessedTextState>) => {
    setText(prev => ({ ...prev, ...updates }))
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

    updateTextState({ isProcessingAI: true })

    try {
      // Fetch all categories from the database
      const categories = await getAllCategories()

      if (!categories || categories.length === 0) {
        throw new Error("No categories found in the database")
      }

      console.log("Available categories:", categories)

      // Match items from the extracted text against database categories
      const words = extractedText.toLowerCase().split(/\s+/)

      const matchedCategories = categories.filter(category =>
        words.some(word => word.toLowerCase() === category.toLowerCase()),
      )

      console.log("Matched categories:", matchedCategories)

      updateTextState({
        processed: matchedCategories.join(", ") || "No matching categories found",
        isProcessingAI: false,
      })
    } catch (error) {
      console.error("Error processing text:", error)
      alert(`Error: ${error instanceof Error ? error.message : "Failed to process text"}`)
      updateTextState({ isProcessingAI: false })
    }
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
      router.push(`/build-list?initialProducts=${encodeURIComponent(items.join(","))}`)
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
          {text.processed && (
            <>
              <Heading size={"md"} mt={4}>
                Processed Items:
              </Heading>
              <Textarea
                autoresize
                value={text.processed}
                onChange={e => updateTextState({ processed: e.target.value })}
                placeholder="Processed items will appear here..."
                mb={4}
              />

              <Group>
                <Button onClick={() => updateTextState({ processed: "" })} disabled={!text.processed}>
                  Clear
                </Button>
                <Button onClick={createShoppingList} disabled={!text.processed.trim()}>
                  Create Shopping List
                </Button>
              </Group>
            </>
          )}
        </Card.Body>
      </Card.Root>
    </VStack>
  )
}
