"use client"

import { CategoryWithPricePerUnit, getAvailableItems } from "@/actions/getAvailableItems"

import { useEffect, useState } from "react"

export function useAvailableItems() {
  const [items, setItems] = useState<CategoryWithPricePerUnit[]>([])

  useEffect(() => {
    const fetchItems = async () => {
      const fetchedItems = await getAvailableItems()
      setItems(fetchedItems)
    }

    fetchItems()
  }, [])

  return items
}
