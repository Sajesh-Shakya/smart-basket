import { ProductsByStore } from "@/actions/getCartByStore"

import { CheckedItems } from "./page"

import { ButtonGroup, Checkbox, Collapsible, Flex, Heading, IconButton, RadioCard, VStack } from "@chakra-ui/react"
import React from "react"
import { FaEdit, FaTrash } from "react-icons/fa"

interface StoreItemsProps {
  children: React.ReactNode
  storeItem: ProductsByStore
  checkedItems: CheckedItems
  handleCheckboxChange: (storeId: number, productId: number, checked: boolean) => void
  handleDeleteItem: (storeId: number, productId: number) => void
}

export const StoreItems = ({
  children,
  storeItem,
  checkedItems,
  handleCheckboxChange,
  handleDeleteItem,
}: StoreItemsProps) => {
  return (
    <RadioCard.Item value={storeItem.store.id.toString()}>
      <RadioCard.ItemHiddenInput />
      <Collapsible.Root>
        <RadioCard.ItemControl>
          <RadioCard.ItemContent>
            <Collapsible.Trigger>
              <RadioCard.ItemText>
                <Heading size="lg" mb={2}>
                  {storeItem.store.name}
                </Heading>
              </RadioCard.ItemText>
              <RadioCard.ItemDescription>{children}</RadioCard.ItemDescription>
            </Collapsible.Trigger>
          </RadioCard.ItemContent>
        </RadioCard.ItemControl>
        <Collapsible.Content>
          <RadioCard.ItemAddon>
            <VStack align={"stretch"}>
              {storeItem.products.map(product => (
                <Flex align={"center"} justify={"space-between"} key={product.id}>
                  <Checkbox.Root
                    checked={checkedItems[storeItem.store.id]?.[product.id] || false}
                    onCheckedChange={e => handleCheckboxChange(storeItem.store.id, product.id, e.checked === true)}
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label>
                      {product.quantity > 1 && `${product.quantity}x`} {product.name} - £
                      {(product.price / 100).toFixed(2)}
                    </Checkbox.Label>
                  </Checkbox.Root>
                  <ButtonGroup size="sm" variant="ghost">
                    <IconButton>
                      <FaEdit />
                    </IconButton>
                    <IconButton onClick={() => handleDeleteItem(storeItem.store.id, product.id)} colorPalette={"red"}>
                      <FaTrash />
                    </IconButton>
                  </ButtonGroup>
                </Flex>
              ))}
            </VStack>
          </RadioCard.ItemAddon>
        </Collapsible.Content>
      </Collapsible.Root>
    </RadioCard.Item>
  )
}
