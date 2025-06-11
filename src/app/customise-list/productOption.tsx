import { Product } from "@/../../generated/prisma"
import { assignProductToCategory } from "@/helpers/localListFunctions"

import ProductCard from "./productCard"

import { Button, Card, Flex, Stack } from "@chakra-ui/react"
import React, { Fragment, useState } from "react"

export default function ProductOption({
  category,
  products,
  handleSelect,
  selectedProductID,
  store,
}: {
  category: string
  products: Product[]
  handleSelect: (id: number) => void
  selectedProductID: number
  store: string
}) {
  const [expanded, setExpanded] = useState(false)

  const selectProduct = (id: number) => {
    const product = products.find(product => product.id === id)!
    assignProductToCategory(category, {
      id,
      name: product.name,
      price: product.price,
      store: {
        name: store,
      },
    })
    console.log("selected a thing")
    handleSelect(id)
  }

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
                  key={index}
                  onClick={() => selectProduct(product.id)}
                  selected={product.id === selectedProductID}
                />
              ))
            : products.slice(0, 1).map((product, index) => (
                <Fragment key={index}>
                  <ProductCard product={product} selected={true} onClick={() => {}} />
                </Fragment>
              ))}
        </Stack>
      </Card.Body>
    </Card.Root>
  )
}
