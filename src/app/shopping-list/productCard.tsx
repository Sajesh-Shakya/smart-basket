import { ProductWithStoreName } from "./page"

import { Card, List } from "@chakra-ui/react"
import { MouseEventHandler } from "react"

export default function ProductCard({
  product,
  onClick,
  selected,
}: {
  product: ProductWithStoreName
  onClick: MouseEventHandler
  selected: boolean
}) {
  return (
    <Card.Root
      flexShrink={"0"}
      onClick={onClick}
      filter={selected ? "invert(0.1)" : "none"}
      cursor={selected ? "default" : "pointer"}
      size="sm"
      p={"4"}
      scrollSnapAlign={"start"}
    >
      <Card.Header>
        <Card.Title>{product.name}</Card.Title>
      </Card.Header>
      <Card.Body>
        <List.Root>
          <List.Item>£{(product.price / 100).toFixed(2)}</List.Item>
          <List.Item>{product.store.name}</List.Item>
        </List.Root>
      </Card.Body>
    </Card.Root>
  )
}
