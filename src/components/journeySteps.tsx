import { Steps } from "@chakra-ui/react"
import Link from "next/link"
import { FaEdit, FaPen, FaShoppingCart, FaSlidersH } from "react-icons/fa"

export default function JourneySteps({ step }: { step: number }) {
  return (
    <Steps.Root step={step} count={journeySteps.length} colorPalette={"blue"}>
      <Steps.List>
        {journeySteps.map((step, index) => (
          <Steps.Item key={index} index={index} title={step.name}>
            <Link href={step.link}>
              <Steps.Indicator>
                <Steps.Status incomplete={step.icon} complete={step.icon} />
              </Steps.Indicator>
            </Link>
            <Steps.Separator />
          </Steps.Item>
        ))}
      </Steps.List>
    </Steps.Root>
  )
}

const journeySteps = [
  {
    name: "Set preferences",
    icon: <FaSlidersH />,
    link: "/set-preferences",
  },
  {
    name: "Build list",
    icon: <FaPen />,
    link: "/build-list",
  },
  {
    name: "Customise list",
    icon: <FaEdit />,
    link: "/customise-list",
  },
  {
    name: "Buy items",
    icon: <FaShoppingCart />,
    link: "/buy-items",
  },
]
