"use client"

import { getAllCategories } from "@/actions/categories"

import { useRouter } from "next/navigation"
import { useState } from "react"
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

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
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
      router.push(`/?initialItems=${encodeURIComponent(items.join(","))}`)
    }
  }

  return (
    <div
      style={{
        padding: "2rem",
        maxWidth: "800px",
        margin: "0 auto",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <h1
        style={{
          fontSize: "1.8rem",
          fontWeight: "bold",
          marginBottom: "1.5rem",
          color: "#2d3748",
        }}
      >
        Import Shopping List from Image
      </h1>

      <div
        style={{
          backgroundColor: "white",
          borderRadius: "0.5rem",
          padding: "1.5rem",
          boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
          marginBottom: "1.5rem",
        }}
      >
        <div style={{ marginBottom: "1.5rem" }}>
          <label
            style={{
              display: "block",
              marginBottom: "0.5rem",
              fontWeight: "500",
              color: "#4a5568",
            }}
          >
            Upload an image of your shopping list:
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={text.isProcessing}
            style={{
              padding: "0.75rem",
              border: "2px dashed #e2e8f0",
              borderRadius: "0.5rem",
              width: "100%",
              backgroundColor: text.isProcessing ? "#f8fafc" : "white",
              cursor: text.isProcessing ? "not-allowed" : "pointer",
              transition: "border-color 0.2s",
            }}
          />
          {(text.isProcessing || text.isProcessingAI) && (
            <div
              style={{
                marginTop: "0.75rem",
                color: "#4a5568",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
              }}
            >
              <div
                style={{
                  width: "16px",
                  height: "16px",
                  border: "2px solid #e2e8f0",
                  borderTopColor: text.isProcessingAI ? "#38a169" : "#3182ce",
                  borderRadius: "50%",
                  animation: "spin 1s linear infinite",
                }}
              />
              {text.isProcessingAI ? "Processing with AI..." : "Extracting text..."}
            </div>
          )}
        </div>

        {text.processed && (
          <div
            style={{
              marginTop: "1.5rem",
              borderTop: "1px solid #edf2f7",
              paddingTop: "1.5rem",
            }}
          >
            <h2
              style={{
                fontSize: "1.25rem",
                fontWeight: "600",
                marginBottom: "1rem",
                color: "#2d3748",
              }}
            >
              Processed Items:
            </h2>
            <div
              style={{
                position: "relative",
                marginBottom: "1.5rem",
              }}
            >
              <textarea
                value={text.processed}
                onChange={e => updateTextState({ processed: e.target.value })}
                style={{
                  width: "100%",
                  minHeight: "120px",
                  padding: "1rem",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.5rem",
                  fontFamily: "inherit",
                  fontSize: "0.95rem",
                  lineHeight: "1.5",
                  resize: "vertical",
                  backgroundColor: "#f8fafc",
                  color: "#2d3748",
                }}
                placeholder="Processed items will appear here..."
                aria-label="Processed shopping list items"
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: "1rem",
                marginTop: "1rem",
              }}
            >
              <button
                onClick={() => updateTextState({ processed: "" })}
                disabled={!text.processed}
                style={{
                  padding: "0.75rem 1.5rem",
                  backgroundColor: "white",
                  color: "#4a5568",
                  border: "1px solid #e2e8f0",
                  borderRadius: "0.5rem",
                  fontWeight: "500",
                  fontSize: "1rem",
                  cursor: !text.processed ? "not-allowed" : "pointer",
                  opacity: !text.processed ? 0.6 : 1,
                  transition: "all 0.2s",
                }}
              >
                Clear
              </button>
              <button
                onClick={createShoppingList}
                disabled={!text.processed.trim()}
                style={{
                  padding: "0.75rem 1.5rem",
                  backgroundColor: text.processed.trim() ? "#38a169" : "#a0aec0",
                  color: "white",
                  border: "none",
                  borderRadius: "0.5rem",
                  fontWeight: "500",
                  fontSize: "1rem",
                  cursor: text.processed.trim() ? "pointer" : "not-allowed",
                  transition: "background-color 0.2s",
                }}
              >
                Create Shopping List
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        * {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          background-color: #f7fafc;
          color: #1a202c;
          line-height: 1.5;
        }

        button {
          font-family: inherit;
        }

        textarea {
          font-family: inherit;
          line-height: inherit;
        }
      `}</style>
    </div>
  )
}
