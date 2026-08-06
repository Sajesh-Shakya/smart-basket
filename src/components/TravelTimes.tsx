import { Box, Flex, Spinner, Tag, Text } from "@chakra-ui/react"
import React, { useCallback, useEffect, useState } from "react"
import { IconType } from "react-icons"
import { FaBicycle, FaBus, FaCar, FaWalking } from "react-icons/fa"

interface TravelTimesProps {
  origin: { lat: number; lng: number; label?: string }
  destination: { lat: number; lng: number; label?: string }
  googleMapsLoaded: boolean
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

const TravelTimes = ({ origin, destination, googleMapsLoaded }: TravelTimesProps) => {
  const [times, setTimes] = useState<Partial<TravelTimeResult>>({})
  const [isLoading, setIsLoading] = useState(true)

  // Generate a unique key for localStorage based on origin and destination
  const getCacheKey = useCallback(() => {
    return `travelTimes_${origin.lat},${origin.lng}_${destination.lat},${destination.lng}`
  }, [destination.lat, destination.lng, origin.lat, origin.lng])

  // Load cached times from localStorage
  const loadCachedTimes = useCallback((): Partial<TravelTimeResult> | null => {
    try {
      const cached = localStorage.getItem(getCacheKey())
      return cached ? JSON.parse(cached) : null
    } catch (e) {
      console.error("Failed to load cached travel times", e)
      return null
    }
  }, [getCacheKey])

  // Save times to localStorage
  const saveTimesToCache = useCallback(
    (times: Partial<TravelTimeResult>) => {
      try {
        localStorage.setItem(getCacheKey(), JSON.stringify(times))
      } catch (e) {
        console.error("Failed to cache travel times", e)
      }
    },
    [getCacheKey],
  )

  useEffect(() => {
    const getTravelTimes = async () => {
      setIsLoading(true)

      // Check for cached times first
      const cachedTimes = loadCachedTimes()
      if (cachedTimes) {
        setTimes(cachedTimes)
        setIsLoading(false)
        return
      }

      if (!window.google?.maps?.DistanceMatrixService) {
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
        saveTimesToCache(results)
      } catch (e) {
        console.error("Error fetching travel times:", e)
      } finally {
        setIsLoading(false)
      }
    }

    getTravelTimes()
  }, [origin, destination, loadCachedTimes, saveTimesToCache])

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

  /* ----------- Full view ----------- */
  return !googleMapsLoaded ? (
    <Spinner />
  ) : (
    <Flex wrap={"wrap"} gap={"2"} mb={4}>
      {Object.entries(MODE_STYLES).map(([mode, { color, icon: TravelIcon }]: [string, ModeStyle]) => (
        <Tag.Root key={mode} colorPalette={color}>
          <Tag.StartElement>
            <TravelIcon />
          </Tag.StartElement>
          <Tag.Label fontWeight="medium">{times[mode as keyof typeof MODE_STYLES]}</Tag.Label>
        </Tag.Root>
      ))}
    </Flex>
  )
}

export default TravelTimes
