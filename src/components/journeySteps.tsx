import { Box, Steps } from "@chakra-ui/react"
import {
  FaBook,
  FaBullhorn, FaClock,
  FaEdit, FaLightbulb,
  FaNewspaper,
  FaPen, FaPuzzlePiece,
  FaQuestion,
  FaShoppingCart,
  FaSlidersH,
  FaUser,
  FaUsers,
} from "react-icons/fa"
import { FaBookAtlas, FaMagnifyingGlass, FaRepeat } from "react-icons/fa6"





export type Journey = keyof typeof journeys

export default function JourneySteps({ step, journey }: { step: number; journey: Journey }) {
  const journeySteps = journeys.slides
  step = 0

  return (
    <Box p={1}>
    <Steps.Root step={step} count={journeySteps.length} colorPalette={"blue"} size={"lg"}>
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
    </Box>
  )
}

const slidesSteps = [
  {
    name: "Pitch",
    icon: <FaBullhorn />,
  },
  {
    name: "Persona",
    icon: <FaUser />,
  },
  {
    name: "Desk Research",
    icon: <FaMagnifyingGlass />,
  },
  {
    name: "The Problem",
    icon: <FaLightbulb />,
  },
  {
    name: "User Stories",
    icon: <FaBook />,
  },
  {
    name: "Review",
    icon: <FaClock />,
  }
]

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
  slides: slidesSteps,
  single: singleJourneySteps,
  "group-host": groupJourneyStepsHost,
  "group-guest": groupJourneyStepsGuest,
}
