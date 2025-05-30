"use client"

import { Button, Card, DataList, Image } from "@chakra-ui/react"
import { FaMapMarkedAlt } from "react-icons/fa"

export default function Direction() {
  return (
    <Card.Root maxW="100%" overflow="hidden">
      <Image src="waitrose.jpeg" alt="This location to waitrose and partners no"></Image>
      <Card.Body gap="2">
        <Card.Title>This is a map to Waitrose</Card.Title>
      </Card.Body>
      <Card.Footer gap="2">
        <DataList.Root orientation="horizontal">
          <DataList.Item>
            <DataList.ItemLabel>Car</DataList.ItemLabel>
            <DataList.ItemValue>15 Mins (0.5 Mile)</DataList.ItemValue>
            <Button rounded="sm">
              Show me the directions <FaMapMarkedAlt></FaMapMarkedAlt>{" "}
            </Button>
          </DataList.Item>
          <DataList.Item>
            <DataList.ItemLabel>Bus</DataList.ItemLabel>
            <DataList.ItemValue>20 Mins (0.5 Mile)</DataList.ItemValue>
            <Button rounded="sm">
              Show me the directions <FaMapMarkedAlt></FaMapMarkedAlt>{" "}
            </Button>
          </DataList.Item>
          <DataList.Item>
            <DataList.ItemLabel>Walk</DataList.ItemLabel>
            <DataList.ItemValue>25 Mins (0.5 Mile)</DataList.ItemValue>
            <Button rounded="sm">
              Show me the directions <FaMapMarkedAlt></FaMapMarkedAlt>{" "}
            </Button>
          </DataList.Item>
        </DataList.Root>
      </Card.Footer>
    </Card.Root>
  )
}
