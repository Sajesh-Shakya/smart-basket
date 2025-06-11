import { ProductWithStore } from "./page"
import ProductCard from "./productCard"

import { Button, Card, Flex, Stack } from "@chakra-ui/react"
import React, { Fragment, useState } from "react"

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
    <Card.Root p={"2"} width={"100%"} size={"sm"}>
      <Card.Header>
        <Flex justifyContent={"space-between"} alignItems={"center"}>
          <Card.Title>{category}</Card.Title>
          {!expanded && products.length > 1 && (
            <Button variant={"outline"} onClick={() => setExpanded(true)} ml={"2"} size={"md"}>
              🔎 Alternatives
            </Button>
          )}
        </Flex>
      </Card.Header>
      <Card.Body>
        <Stack
          direction={"row"}
          align={"center"}
          overflowX={"auto"}
          scrollSnapType="x"
          scrollSnapStrictness="proximity"
        >
          {expanded
            ? products.map((product, index) => (
                <ProductCard
                  product={product}
                  store={product.store}
                  key={index}
                  onClick={() => handleSelect(product.id)}
                  selected={product.id === selectedProductID}
                />
              ))
            : products.slice(0, 1).map((product, index) => (
                <Fragment key={index}>
                  <ProductCard product={product} store={product.store} selected={true} onClick={() => {}} />
                </Fragment>
              ))}
        </Stack>
      </Card.Body>
    </Card.Root>
  )
}
