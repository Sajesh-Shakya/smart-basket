import { Box, Steps } from "@chakra-ui/react";
import {
  FaBook,
  FaBullhorn,
  FaCheckCircle,
  FaClock,
  FaEdit,
  FaIdBadge,
  FaLightbulb,
  FaNewspaper,
  FaPen,
  FaProjectDiagram,
  FaPuzzlePiece,
  FaQuestion,
  FaRoute,
  FaSearch,
  FaShoppingCart,
  FaSlidersH,
  FaUser,
  FaUsers,
} from "react-icons/fa"
import { FaBookAtlas, FaMagnifyingGlass, FaRepeat } from "react-icons/fa6";





export type Journey = keyof typeof journeys

export default function JourneySteps({ step, journey }: { step: number; journey: Journey }) {
  const journeySteps = journeys.slides
  step = 6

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
    name: "Research",
    icon: <FaSearch />,
  },
  {
    name: "Persona",
    icon: <FaIdBadge />,
  },
  {
    name: "Opportunity Statement",
    icon: <FaLightbulb />,
  },
  {
    name: "User Journeys",
    icon: <FaRoute />,
  },
  {
    name: "System Architecture",
    icon: <FaProjectDiagram />,
  },
  {
    name: "Evaluation",
    icon: <FaCheckCircle />,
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
