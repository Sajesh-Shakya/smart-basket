import { HStack, IconButton, NumberInput } from "@chakra-ui/react"
import { LuMinus, LuPlus } from "react-icons/lu"

export default function QuantityAdjuster({
  onChange,
  initialValue,
}: {
  onChange: (value: number) => void
  initialValue?: number
}) {
  return (
    <NumberInput.Root
      defaultValue={(initialValue || 1).toString()}
      onValueChange={e => onChange(e.valueAsNumber)}
      unstyled
      spinOnPress={false}
      size="sm"
      min={1}
    >
      <HStack gap="2">
        <NumberInput.DecrementTrigger asChild>
          <IconButton variant="outline" size="sm">
            <LuMinus />
          </IconButton>
        </NumberInput.DecrementTrigger>
        <NumberInput.ValueText textAlign="center" fontSize="lg" minW="3ch" />
        <NumberInput.IncrementTrigger asChild>
          <IconButton variant="outline" size="sm">
            <LuPlus />
          </IconButton>
        </NumberInput.IncrementTrigger>
      </HStack>
    </NumberInput.Root>
  )
}
