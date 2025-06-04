import { ProductWithStoreName } from "./page"
import ProductCard from "./productCard"

import { Button, Card, Stack } from "@chakra-ui/react"
import React, { Fragment, useState } from "react"

export default function ProductOption({
  category,
  products,
  handleSelect,
  selectedProductID,
}: {
  category: string
  products: ProductWithStoreName[]
  handleSelect: (id: number) => void
  selectedProductID: number
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card.Root p={"2"} width={"100%"} size={"sm"}>
      <Card.Header>
        <Card.Title>{category}</Card.Title>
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
                  key={index}
                  onClick={() => handleSelect(product.id)}
                  selected={product.id === selectedProductID}
                />
              ))
            : products.slice(0, 1).map((product, index) => (
                <Fragment key={index}>
                  <ProductCard product={product} selected={true} onClick={() => {}} />
                  {products.length > 1 && (
                    <Button variant={"outline"} onClick={() => setExpanded(true)} ml={"2"} size={"lg"}>
                      🔎 See alternatives
                    </Button>
                  )}
                </Fragment>
              ))}
        </Stack>
      </Card.Body>
    </Card.Root>
  )
}
