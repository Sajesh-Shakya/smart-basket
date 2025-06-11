import QuantityAdjuster from "@/components/quantityAdjuster"

import { ProductWithStore } from "./page"
import ProductCard from "./productCard"

import { HStack, Heading, IconButton, List, RadioCard, Text, VStack } from "@chakra-ui/react"
import React, { useState } from "react"
import { FaEdit } from "react-icons/fa"

export default function ProductOption({
  category,
  products,
  handleSelect,
  selectedProductID,
  onQuantityChange,
}: {
  category: string
  products: ProductWithStore[]
  handleSelect: (id: number) => void
  selectedProductID: number
  onQuantityChange: (quantity: number) => void
}) {
  const [expanded, setExpanded] = useState(false)
  const selectedProduct = products.find(product => product.id === selectedProductID)

  return (
    selectedProduct &&
    (expanded ? (
      <RadioCard.Root
        p={"2"}
        width={"100%"}
        size={"sm"}
        value={selectedProductID?.toString()}
        onValueChange={e => {
          handleSelect(parseInt(e.value!))
          setExpanded(false)
        }}
      >
        <RadioCard.Label w={"100%"}>
          <Heading>Pick {category}:</Heading>
        </RadioCard.Label>
        <HStack align={"stretch"} overflowX={"auto"} scrollSnapType="x" scrollSnapStrictness="proximity">
          {products.map((product, index) => (
            <ProductCard
              product={product}
              store={product.store}
              key={index}
              onClick={() => product.id === selectedProductID && setExpanded(false)}
            />
          ))}
        </HStack>
      </RadioCard.Root>
    ) : (
      <List.Item ml={"5"} mb={4}>
        <HStack justify={"space-between"}>
          <VStack align={"start"}>
            <Text>{selectedProduct.name}</Text>
            <Text fontSize={"sm"} fontWeight={"light"}>
              (£{(selectedProduct.price / 100).toFixed(2)} • {selectedProduct.store})
            </Text>
            <QuantityAdjuster onChange={onQuantityChange} />
          </VStack>
          <IconButton variant={"ghost"} onClick={() => setExpanded(true)}>
            <FaEdit />
          </IconButton>
        </HStack>
      </List.Item>
    ))
  )
}
