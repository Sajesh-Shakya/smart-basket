"use client"

import JourneySteps from "@/components/journeySteps"

import { Button, Heading, Icon, Link, VStack } from "@chakra-ui/react"
import { FaArrowRight } from "react-icons/fa"

export default function SetPreferences() {
  return (
    <VStack w="100%" align={"stretch"}>
      <JourneySteps step={0} />
      <Heading size="2xl" alignSelf={"center"}>
        Tell Us Your Requirements
      </Heading>
      <Link href="/build-list">
        <Button variant="subtle" w={"100%"} size={"xl"} colorPalette={"blue"}>
          Continue
          <Icon>
            <FaArrowRight />
          </Icon>
        </Button>
      </Link>
    </VStack>
  )
}
