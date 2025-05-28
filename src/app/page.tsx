"use client"

import { createItem, getItems } from "@/actions/item"

import styles from "./page.module.css"

import { Item } from "../../generated/prisma"
import { useEffect, useState } from "react"

export default function Home() {
  const [itemName, setItemName] = useState("")
  const [itemPrice, setItemPrice] = useState<number | "">("")
  const [items, setItems] = useState<Item[]>([])

  const fetchItems = async () => {
    const items = await getItems()
    setItems(items)
  }

  useEffect(() => {
    fetchItems()
  }, [])

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Prisma Client Example</h1>
      <div className={styles.form}>
        <input type="text" placeholder="Item Name" value={itemName} onChange={e => setItemName(e.target.value)} />
        <input
          type="number"
          placeholder="Item Price"
          value={itemPrice}
          onChange={e => setItemPrice(Number(e.target.value))}
        />
        <button
          onClick={async () => {
            if (itemName && itemPrice) {
              await createItem(itemName, itemPrice)
              await fetchItems()
              setItemName("")
              setItemPrice("")
            }
          }}
        >
          Add Item
        </button>
      </div>

      <h1 className={styles.title}>Items</h1>
      <ul className={styles.itemList}>
        {items.map(item => (
          <li key={item.id} className={styles.item}>
            <span className={styles.itemName}>{item.name}</span>{" "}
            <span className={styles.itemPrice}>${item.price.toFixed(2)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
