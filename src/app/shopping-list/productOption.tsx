import { ProductWithStore, SelectedProducts } from "./page"
import ProductCard from "./productCard"

import { Button, Card, Stack } from "@chakra-ui/react"
import React, { Fragment, useState } from "react"

export default function ProductOption({
  products,
  selectedProducts,
  selectProduct,
}: {
  products: ProductWithStore[]
  selectedProducts: SelectedProducts
  selectProduct: (name: string, id: number) => void
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <Card.Root p={"2"} width={"100%"}>
      <Stack direction={"row"} overflowX={"auto"} align={"center"}>
        {expanded
          ? products.map((product, index) => (
              <ProductCard
                product={product}
                key={index}
                onClick={() => selectProduct(product.name, product.id)}
                selected={selectedProducts[product.name] === product.id}
              />
            ))
          : products.slice(0, 1).map((product, index) => (
              <Fragment key={index}>
                <ProductCard product={product} selected={true} onClick={() => {}} />
                {products.length > 1 && (
                  <Button variant={"outline"} onClick={() => setExpanded(true)} ml={"2"}>
                    {">"} See alternatives
                  </Button>
                )}
              </Fragment>
            ))}
      </Stack>
    </Card.Root>
  )
}
