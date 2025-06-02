"use client"

import { getCart } from "@/actions/getCart"

import Direction from "./direction"

import { Product } from "../../../generated/prisma"
import { Box, Checkbox, Flex, Heading, Text, VStack } from "@chakra-ui/react"
import React from "react"
import { useEffect, useState } from "react"

export default function ListView() {
  // const items = getCart();

  const [items, setItems] = useState<Product[]>([])
  // const items = [
  //   { name: "Apples", quantity: 2, price: 1.5 },
  //   { name: "Bananas", quantity: 5, price: 2.0 },
  // ]
  useEffect(() => {
    // This is where you would fetch the cart items from your backend
    // For now, we are using a static array of items
    const fetchProducts = async () => {
      const products = await getCart(Number(localStorage.uid!))
      setItems(products)
    }
    fetchProducts()
  }, []) // changed dependency array from [items] to []
  const [checkedItems, setCheckedItems] = useState(new Array(items.length).fill(false))

  const calculateTotal = () => {
    return items.reduce((total, item, index) => {
      if (checkedItems[index]) {
        return total + item.price
      }
      return total
    }, 0)
  }

  return (
    <Box p={5} maxWidth={"100%"}>
      <h1>Google Map to {}</h1>
      <Direction></Direction>
      <Heading mb={4}>Shopping List</Heading>

      <VStack align="start" mb={4}>
        {items.map((item, index) => (
          <Flex key={index} width="100%" justify="space-between">
            <Checkbox.Root
              onChange={e => {
                const newCheckedItems = [...checkedItems]
                newCheckedItems[index] = (e.target as HTMLInputElement).checked
                setCheckedItems(newCheckedItems)
              }}
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control>
                <Checkbox.Indicator />
              </Checkbox.Control>
              <Checkbox.Label />
              <Text as={checkedItems[index] ? "s" : "span"} color={checkedItems[index] ? "gray.500" : "default"}>
                {item.name} - £{(item.price / 100).toFixed(2)}
              </Text>
            </Checkbox.Root>
          </Flex>
        ))}
      </VStack>

      <Box borderTop="1px" borderColor="gray.200" pt={3}>
        <Text fontWeight="bold">Total of checked items: £{(calculateTotal() / 100).toFixed(2)}</Text>
      </Box>
    </Box>
  )
}
