"use client"

import { getAvailableItems } from "@/actions/getAvailableItems"

import { useEffect, useState } from "react"

export function useAvailableItems() {
  const [items, setItems] = useState<string[]>([])

  useEffect(() => {
    const fetchItems = async () => {
      const fetchedItems = await getAvailableItems()
      setItems(fetchedItems)
    }

    fetchItems()
  }, [])

  return items
}
