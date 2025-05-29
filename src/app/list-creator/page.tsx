"use client"

import styles from "./list-creator.module.css"

import { validateItemExists } from "../../actions/check-item"
import HomeIcon from "@mui/icons-material/Home"
import Link from "next/link"
import { useRouter } from "next/navigation"
import React from "react"
import { useState } from "react"

export default function ListCreator() {
  const [items, setItems] = useState<string[]>([])
  const [newItem, setNewItem] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const router = useRouter()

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
      // Here you would typically save to a database
      const productsParam = items.map(item => `${encodeURIComponent(item)}`).join(",")

      router.push(`/shopping-list?products=${productsParam}`)
    }
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Shopping List</h1>

      <div className={styles.card}>
        <form onSubmit={handleSubmit}>
          <div className={styles.formGroup}>
            <input
              type="text"
              placeholder="Enter item name"
              value={newItem}
              onChange={e => setNewItem(e.target.value)}
              onKeyDown={handleKeyDown}
              className={styles.input}
            />
            <button type="submit" className={styles.button} disabled={isValidating}>
              {isValidating ? "Checking..." : "+"}
            </button>
          </div>
          {error && <div className={styles.errorMessage}>{error}</div>}
        </form>
      </div>

      <div className={styles.card}>
        <h2 className={styles.subtitle}>Your Items ({items.length})</h2>

        {items.length === 0 ? (
          <p className={styles.placeholder}>No items yet. Add some above!</p>
        ) : (
          <ul className={styles.list}>
            {items.map((item, index) => (
              <li key={index} className={styles.listItem}>
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className={styles.buttonContainer}>
        <button
          onClick={handleFinalSubmit}
          disabled={items.length === 0}
          className={`${styles.button} ${styles.primary}`}
        >
          Submit Shopping List
        </button>
      </div>

      <Link href="/" className={styles.homeLink}>
        <HomeIcon fontSize="large" />
      </Link>
    </div>
  )
}
