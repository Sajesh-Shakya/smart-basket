"use client"

import { Button, Heading, Icon, Link, VStack } from "@chakra-ui/react"
import { FaFileImport, FaList, FaMapMarked } from "react-icons/fa"

export default function Home() {
  return (
    <VStack w="100%" align={"stretch"}>
      <Heading size="2xl" alignSelf={"center"}>
        Smart Shop
      </Heading>
      <Link href="#">
        <Button colorPalette="blue" w={"100%"}>
          <Icon>
            <FaMapMarked />
          </Icon>
          Plan your journey
        </Button>
      </Link>
      <Link href="#">
        <Button w={"100%"}>
          <Icon>
            <FaFileImport />
          </Icon>
          Import a list
        </Button>
      </Link>
      <Link href="#">
        <Button w={"100%"}>
          <Icon>
            <FaList />
          </Icon>
          View saved lists
        </Button>
      </Link>
    </VStack>
  )
}
