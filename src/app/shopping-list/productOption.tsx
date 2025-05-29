import { ProductWithStore, SelectedProducts } from "./page"
import ProductCard from "./productCard"

import { Card, Stack } from "@chakra-ui/react"

export default function ProductOption({
  products,
  selectedProducts,
  selectProduct,
}: {
  products: ProductWithStore[]
  selectedProducts: SelectedProducts
  selectProduct: (name: string, id: number) => void
}) {
  return (
    <Card.Root p={"2"}>
      <Stack direction={"row"} overflowX={"auto"}>
        {products.map((product, index) => (
          <ProductCard
            product={product}
            key={index}
            onClick={() => selectProduct(product.name, product.id)}
            selected={selectedProducts[product.name] === product.id}
          />
        ))}
      </Stack>
    </Card.Root>
  )
}
