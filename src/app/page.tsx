"use client"

import styles from "./page.module.css"

import { useState } from "react"

export default function Home() {
  const [itemName, setItemName] = useState("")
  const [itemPrice, setItemPrice] = useState<number | "">("")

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
              setItemName("")
              setItemPrice("")
            }
          }}
        >
          Add Item
        </button>
      </div>

      <h1 className={styles.title}>Items</h1>
      <ul className={styles.itemList}></ul>
    </div>
  )
}
