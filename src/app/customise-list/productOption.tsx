import { ProductWithStore } from "./page"
import ProductCard from "./productCard"

import { Button, Flex, HStack, Heading, RadioCard } from "@chakra-ui/react"
import React, { useState } from "react"

export default function ProductOption({
  category,
  products,
  handleSelect,
  selectedProductID,
}: {
  category: string
  products: ProductWithStore[]
  handleSelect: (id: number) => void
  selectedProductID: number
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <RadioCard.Root
      p={"2"}
      width={"100%"}
      size={"sm"}
      value={selectedProductID?.toString()}
      onValueChange={e => handleSelect(parseInt(e.value!))}
    >
      <RadioCard.Label>
        <Flex justifyContent={"space-between"} alignItems={"center"} w={"100%"}>
          <Heading>{category}</Heading>
          {!expanded && products.length > 1 && (
            <Button variant={"outline"} onClick={() => setExpanded(true)} ml={"2"} size={"md"}>
              🔎 Alternatives
            </Button>
          )}
        </Flex>
      </RadioCard.Label>
      <HStack align={"stretch"} overflowX={"auto"} scrollSnapType="x" scrollSnapStrictness="proximity">
        {expanded
          ? products.map((product, index) => <ProductCard product={product} store={product.store} key={index} />)
          : products
              .slice(0, 1)
              .map((product, index) => <ProductCard product={product} store={product.store} key={index} />)}
      </HStack>
    </RadioCard.Root>
  )
}
