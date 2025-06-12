"use client"

import JourneySteps from "@/components/journeySteps"

import { Button, Group, Heading, Icon, Link, RadioCard, VStack } from "@chakra-ui/react"
import { useEffect, useState } from "react"
import { FaArrowRight, FaUser, FaUsers } from "react-icons/fa"

export default function SetPreferences() {
  const [isGroup, setIsGroup] = useState<boolean>(false)

  useEffect(() => {
    setIsGroup(localStorage.getItem("isGroup") === "true")
  }, [])

  useEffect(() => {
    localStorage.setItem("isGroup", isGroup ? "true" : "false")
  }, [isGroup])

  return (
    <VStack w="100%" align={"stretch"}>
      <JourneySteps step={0} journey={isGroup ? "group-host" : "single"} />
      <Heading size="2xl" alignSelf={"center"}>
        Tell Us Your Requirements
      </Heading>
      <RadioCard.Root
        orientation="vertical"
        align="center"
        value={isGroup ? "true" : "false"}
        my={"4"}
        size={"lg"}
        onValueChange={e => setIsGroup(e.value === "true")}
      >
        <Group attached orientation={"horizontal"}>
          <RadioCard.Item value={"false"}>
            <RadioCard.ItemHiddenInput />
            <RadioCard.ItemControl>
              <Icon size="xl" as={FaUser} />
              <RadioCard.ItemText>{"Single"}</RadioCard.ItemText>
            </RadioCard.ItemControl>
          </RadioCard.Item>
          <RadioCard.Item value={"true"}>
            <RadioCard.ItemHiddenInput />
            <RadioCard.ItemControl>
              <Icon size={"2xl"} as={FaUsers} />
              <RadioCard.ItemText>{"Group"}</RadioCard.ItemText>
            </RadioCard.ItemControl>
          </RadioCard.Item>
        </Group>
      </RadioCard.Root>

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
