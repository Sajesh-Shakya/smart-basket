import { Product } from "@/../generated/prisma"

import { Flex, RadioCard, Text, VStack } from "@chakra-ui/react"

export default function ProductCard({
  product,
  store,
  onClick,
}: {
  product: Product
  store: string
  onClick: () => void
}) {
  return (
    <RadioCard.Item
      flex={"0 0 auto"}
      value={product.id.toString()}
      p={"4"}
      mb={2}
      maxWidth={"80%"}
      scrollSnapAlign={"start"}
      onClick={onClick}
    >
      <RadioCard.ItemHiddenInput />
      <RadioCard.ItemControl>
        <RadioCard.ItemContent height={"100%"}>
          <RadioCard.ItemText pb={1}>{product.name}</RadioCard.ItemText>
          <RadioCard.ItemDescription height={"100%"}>
            <VStack align={"start"} justify={"space-between"} height={"100%"}>
              <Text fontSize="md" color="gray.fg" fontWeight="bold" mr={2}>
                {store}
              </Text>
              <Flex alignItems="baseline">
                <Text fontSize="xl" fontWeight="bold" mr={2}>
                  £{(product.price / 100).toFixed(2)}
                </Text>
                <Text fontSize="sm" color="gray.fg" fontWeight="thin">
                  £{(product.pricePerUnit / 100).toFixed(2)}/{product.unit}
                </Text>
              </Flex>
            </VStack>
          </RadioCard.ItemDescription>
        </RadioCard.ItemContent>
      </RadioCard.ItemControl>
    </RadioCard.Item>
  )
}
