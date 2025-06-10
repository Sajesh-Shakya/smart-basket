import { ProductWithStoreName } from "./page"

import { Box, Card, Flex, Text } from "@chakra-ui/react"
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
      maxWidth={"80%"}
      scrollSnapAlign={"start"}
    >
      <Card.Header pb={1}>
        <Card.Title fontSize="lg" fontWeight="semibold">
          {product.name}
        </Card.Title>
      </Card.Header>
      <Card.Body pt={0}>
        <Text fontSize="md" color="gray.fg" fontWeight="semibold">
          {product.store.name}
        </Text>
        <Box pt={4}>
          <Flex alignItems="baseline">
            <Text fontSize="xl" fontWeight="bold" mr={2}>
              £{(product.price / 100).toFixed(2)}
            </Text>
            <Text fontSize="sm" color="gray.fg" fontWeight="thin">
              £{(product.pricePerUnit / 100).toFixed(2)}/{product.unit}
            </Text>
          </Flex>
        </Box>
      </Card.Body>
    </Card.Root>
  )
}
