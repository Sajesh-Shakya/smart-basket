import { Steps } from "@chakra-ui/react"
import { FaEdit, FaPen, FaShoppingCart, FaSlidersH, FaUsers } from "react-icons/fa"

export type Journey = keyof typeof journeys

export default function JourneySteps({ step, journey }: { step: number; journey: Journey }) {
  const journeySteps = journeys[journey]

  return (
    <Steps.Root step={step} count={journeySteps.length} colorPalette={"blue"}>
      <Steps.List>
        {journeySteps.map((step, index) => (
          <Steps.Item key={index} index={index} title={step.name}>
            <Steps.Indicator>
              <Steps.Status incomplete={step.icon} complete={step.icon} />
            </Steps.Indicator>
            <Steps.Separator />
          </Steps.Item>
        ))}
      </Steps.List>
    </Steps.Root>
  )
}

const singleJourneySteps = [
  {
    name: "Set preferences",
    icon: <FaSlidersH />,
  },
  {
    name: "Build list",
    icon: <FaPen />,
  },
  {
    name: "Customise list",
    icon: <FaEdit />,
  },
  {
    name: "Buy items",
    icon: <FaShoppingCart />,
  },
]

const groupJourneyStepsHost = [
  {
    name: "Set preferences",
    icon: <FaSlidersH />,
  },
  {
    name: "Build list",
    icon: <FaPen />,
  },
  {
    name: "Shared list",
    icon: <FaUsers />,
  },
  {
    name: "Customise list",
    icon: <FaEdit />,
  },
  {
    name: "Buy items",
    icon: <FaShoppingCart />,
  },
]

const groupJourneyStepsGuest = [
  {
    name: "Shared list",
    icon: <FaUsers />,
  },
  {
    name: "Customise list",
    icon: <FaEdit />,
  },
  {
    name: "Buy items",
    icon: <FaShoppingCart />,
  },
]

const journeys = {
  single: singleJourneySteps,
  "group-host": groupJourneyStepsHost,
  "group-guest": groupJourneyStepsGuest,
}
