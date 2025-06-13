import { Box, Flex, HStack, Spinner, Stack, Tag, Text } from "@chakra-ui/react"
import React, { useEffect, useState } from "react"
import { IconType } from "react-icons"
import { FaBicycle, FaBus, FaCar, FaInfoCircle, FaWalking } from "react-icons/fa"

interface TravelTimesProps {
  origin: { lat: number; lng: number; label?: string }
  destination: { lat: number; lng: number; label?: string }
  compact?: boolean
}

interface TravelTimeResult {
  driving: string
  bicycling: string
  transit: string
  walking: string
}

type ModeStyle = {
  icon: IconType
  color: string
  label: string
}

const MODE_STYLES = {
  driving: { icon: FaCar, color: "blue", label: "Driving" },
  bicycling: { icon: FaBicycle, color: "green", label: "Cycling" },
  transit: { icon: FaBus, color: "purple", label: "Public Transport" },
  walking: { icon: FaWalking, color: "orange", label: "Walking" },
} as const

const TravelTimes = ({ origin, destination, compact = false }: TravelTimesProps) => {
  const [times, setTimes] = useState<Partial<TravelTimeResult>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const getTravelTimes = async () => {
      setIsLoading(true)
      setError(null)

      if (!window.google?.maps?.DistanceMatrixService) {
        setError("Distance Matrix API not loaded")
        setIsLoading(false)
        return
      }

      const service = new google.maps.DistanceMatrixService()
      const travelModes: (keyof TravelTimeResult)[] = ["driving", "bicycling", "transit", "walking"]
      const results: Partial<TravelTimeResult> = {}

      try {
        await Promise.all(
          travelModes.map(async mode => {
            try {
              const originLatLng = new google.maps.LatLng(origin.lat, origin.lng)
              const destinationLatLng = new google.maps.LatLng(destination.lat, destination.lng)

              const response = await service.getDistanceMatrix({
                origins: [originLatLng],
                destinations: [destinationLatLng],
                travelMode: google.maps.TravelMode[mode.toUpperCase() as keyof typeof google.maps.TravelMode],
                unitSystem: google.maps.UnitSystem.METRIC,
              })

              const element = response.rows[0]?.elements[0]
              results[mode] = element?.status === "OK" && element.duration ? element.duration.text : "N/A"
            } catch {
              results[mode] = "Error"
            }
          }),
        )

        setTimes(results)
      } catch {
        setError("Failed to load travel times")
      } finally {
        setIsLoading(false)
      }
    }

    getTravelTimes()
  }, [origin, destination])

  /* ------------ Loading ------------ */
  if (isLoading) {
    return (
      <Box p={4} borderRadius="md" boxShadow="sm" bg="white" _dark={{ bg: "gray.800" }} textAlign="center">
        <Spinner size="sm" mr={2} />
        <Text color="gray.800" _dark={{ color: "gray.100" }}>
          Calculating travel times...
        </Text>
      </Box>
    )
  }

  /* ------------ Error ------------ */
  if (error) {
    return compact ? (
      <Text fontSize="xs" color="gray.600" _dark={{ color: "gray.500" }}>
        Travel times unavailable
      </Text>
    ) : (
      <Box p={4} borderRadius="md" bg="red.50" color="red.600" _dark={{ bg: "red.900", color: "red.200" }}>
        <Stack direction="row" gap={3}>
          <Box as={FaInfoCircle} />
          <Text>{error}</Text>
        </Stack>
      </Box>
    )
  }

  /* ----------- Compact view ---------- */
  if (compact) {
    return (
      <Flex wrap={"wrap"} gap={"2"} mb={4}>
        {Object.entries(MODE_STYLES).map(([mode, { color, label, icon: TravelIcon }]: [string, ModeStyle]) => (
          <Tag.Root key={mode} colorPalette={color}>
            <Tag.StartElement>
              <TravelIcon />
            </Tag.StartElement>
            <Tag.Label fontWeight="medium">
              {label} {times[mode as keyof typeof MODE_STYLES]}
            </Tag.Label>
          </Tag.Root>
        ))}
      </Flex>
    )
  }

  /* ----------- Full view ----------- */
  return (
    <Box p={4} borderRadius="md" boxShadow="sm">
      <Text fontWeight="bold" mb={3} fontSize="lg" color="gray.800" _dark={{ color: "gray.100" }}>
        Travel Times {origin.label && destination.label && `from ${origin.label} to ${destination.label}`}
      </Text>
      <HStack gap={3} align="stretch">
        {Object.entries(MODE_STYLES).map(([mode, { color, label, icon: Icon }]: [string, ModeStyle]) => (
          <Tag.Root key={mode}>
            <Tag.StartElement>
              <Icon />
            </Tag.StartElement>
            <Tag.Label color={color} fontWeight="medium">
              {label} {times[mode as keyof typeof MODE_STYLES]}
            </Tag.Label>
          </Tag.Root>

          // <Box key={mode} borderLeftWidth="3px" borderLeftColor={color} pl={3} py={1}>
          //   <Stack direction="row" gap={3} align="center">
          //     <Box as={MODE_STYLES[mode as keyof typeof MODE_STYLES].icon} color={color} boxSize={4} />
          //     <Text flex={1} fontSize="sm" color="gray.600" _dark={{ color: "gray.400" }} ml={1}>
          //       {label}
          //     </Text>
          //     <Text fontWeight="medium" color="gray.800" _dark={{ color: "gray.100" }}>
          //       {times[mode as keyof TravelTimeResult] || "N/A"}
          //     </Text>
          //   </Stack>
          // </Box>
        ))}
      </HStack>
      <Text mt={2} fontSize="xs" fontStyle="italic" color="gray.600" _dark={{ color: "gray.400" }}>
        Times are approximate and may vary based on traffic conditions
      </Text>
    </Box>
  )
}

export default TravelTimes
