import { ProductsByStore } from "@/actions/getCartByStore"

import { CheckedItems } from "./page"

import { ButtonGroup, Checkbox, Collapsible, Flex, Heading, IconButton, RadioCard, VStack } from "@chakra-ui/react"
import React from "react"
import { FaEdit, FaTrash } from "react-icons/fa"

interface StoreItemsProps {
  children: React.ReactNode
  storeItems: ProductsByStore
  checkedItems: CheckedItems
  handleCheckboxChange: (storeId: number, productId: number, checked: boolean) => void
  handleDeleteItem: (storeId: number, productId: number) => void
  setItemEditName: (name: string) => void
  setItemEditPrice: (price: number) => void
  setItemEditQuantity: (quantity: number) => void
  setItemEditStoreId: (productId: number) => void
}

export const StoreItems = ({
  children,
  storeItems,
  checkedItems,
  handleCheckboxChange,
  handleDeleteItem,
  setItemEditName,
  setItemEditPrice,
  setItemEditQuantity,
  setItemEditStoreId,
}: StoreItemsProps) => {
  return (
    <RadioCard.Item value={storeItems.store.id.toString()}>
      <RadioCard.ItemHiddenInput />
      <Collapsible.Root>
        <Collapsible.Trigger>
          <RadioCard.ItemControl>
            <RadioCard.ItemContent>
              <RadioCard.ItemText>
                <Heading size="lg" mb={2}>
                  {storeItems.store.name}
                </Heading>
              </RadioCard.ItemText>
              <RadioCard.ItemDescription>{children}</RadioCard.ItemDescription>
            </RadioCard.ItemContent>
          </RadioCard.ItemControl>
        </Collapsible.Trigger>
        <Collapsible.Content>
          <RadioCard.ItemAddon>
            <VStack align={"stretch"}>
              {storeItems.products.map(product => (
                <Flex align={"center"} justify={"space-between"} key={product.id}>
                  <Checkbox.Root
                    checked={checkedItems[storeItems.store.id]?.[product.id] || false}
                    onCheckedChange={e => handleCheckboxChange(storeItems.store.id, product.id, e.checked === true)}
                  >
                    <Checkbox.HiddenInput />
                    <Checkbox.Control />
                    <Checkbox.Label
                      style={{
                        textDecoration: checkedItems[storeItems.store.id]?.[product.id] ? "line-through" : "none",
                        color: checkedItems[storeItems.store.id]?.[product.id] ? "gray" : "inherit",
                      }}
                    >
                      {product.quantity > 1 && `${product.quantity}x`} {product.name} - £
                      {(product.price / 100).toFixed(2)}
                    </Checkbox.Label>
                  </Checkbox.Root>
                  <ButtonGroup size="sm" variant="ghost">
                    <IconButton
                      onClick={() => {
                        setItemEditName(product.name)
                        setItemEditPrice(product.price / 100)
                        setItemEditQuantity(product.quantity)
                        setItemEditStoreId(product.id)
                      }}
                    >
                      <FaEdit />
                    </IconButton>
                    <IconButton onClick={() => handleDeleteItem(storeItems.store.id, product.id)} colorPalette={"red"}>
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
