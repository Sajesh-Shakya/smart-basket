import { Box, Text, Stack, Icon } from "@chakra-ui/react";
import { FaCar, FaBicycle, FaBus, FaWalking, FaInfoCircle } from "react-icons/fa";
import { useEffect, useState } from "react";
import { Spinner } from '@chakra-ui/react';

interface TravelTimesProps {
  origin: { lat: number; lng: number; label?: string };
  destination: { lat: number; lng: number; label?: string };
  compact?: boolean;
}

interface TravelTimeResult {
  driving: string;
  bicycling: string;
  transit: string;
  walking: string;
}

const MODE_STYLES = {
  driving: { icon: FaCar, color: 'blue.500', label: 'Driving' },
  bicycling: { icon: FaBicycle, color: 'green.500', label: 'Cycling' },
  transit: { icon: FaBus, color: 'purple.500', label: 'Public Transport' },
  walking: { icon: FaWalking, color: 'orange.500', label: 'Walking' },
} as const;

const TravelTimes = ({ origin, destination, compact = false }: TravelTimesProps) => {
  const [times, setTimes] = useState<Partial<TravelTimeResult>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const getTravelTimes = async () => {
      setIsLoading(true);
      setError(null);
      
      if (!window.google?.maps?.DistanceMatrixService) {
        setError('Distance Matrix API not loaded');
        setIsLoading(false);
        return;
      }

      const service = new google.maps.DistanceMatrixService();
      const travelModes: (keyof TravelTimeResult)[] = ['driving', 'bicycling', 'transit', 'walking'];
      const results: Partial<TravelTimeResult> = {};

      try {
        // Process each travel mode in parallel
        await Promise.all(travelModes.map(async (mode) => {
          try {
            // Create LatLng objects once
            const originLatLng = new google.maps.LatLng(origin.lat, origin.lng);
            const destinationLatLng = new google.maps.LatLng(destination.lat, destination.lng);
            
            const response = await service.getDistanceMatrix({
              origins: [originLatLng],
              destinations: [destinationLatLng],
              travelMode: google.maps.TravelMode[mode.toUpperCase() as keyof typeof google.maps.TravelMode],
              unitSystem: google.maps.UnitSystem.METRIC
            });

            const element = response.rows[0]?.elements[0];
            if (element?.status === 'OK' && element.duration) {
              results[mode] = element.duration.text;
            } else {
              results[mode] = 'N/A';
            }
          } catch (err) {
            console.error(`Error getting ${mode} time:`, err);
            results[mode] = 'Error';
          }
        }));

        setTimes(results);
      } catch (err) {
        console.error('Error getting travel times:', err);
        setError('Failed to load travel times');
      } finally {
        setIsLoading(false);
      }
    };

    getTravelTimes();
  }, [origin, destination]);

  if (isLoading) {
    return (
      <Box p={4} bg="white" borderRadius="md" boxShadow="sm" textAlign="center">
        <Spinner size="sm" mr={2} />
        <Text>Calculating travel times...</Text>
      </Box>
    );
  }

  if (error) {
    return compact ? (
      <Text fontSize="xs" color="gray.500">Travel times unavailable</Text>
    ) : (
      <Box p={4} bg="red.50" borderRadius="md" color="red.600">
        <Stack direction="row" gap={3}>
          <Icon as={FaInfoCircle} />
          <Text>{error}</Text>
        </Stack>
      </Box>
    );
  }

  if (compact) {
    return (
      <Box display="flex" gap={2} flexWrap="wrap">
        {Object.entries(MODE_STYLES).map(([mode, { icon: Icon, color }]) => (
          <Box 
            key={mode} 
            display="flex" 
            alignItems="center" 
            gap={1}
            bg="gray.50" 
            px={2} 
            py={0.5} 
            borderRadius="md"
            borderLeft={`2px solid`}
            borderLeftColor={color}
          >
            <Icon size={10} color={color} />
            <Text fontSize="xs" fontWeight="medium">
              {times[mode as keyof TravelTimeResult] || '...'}
            </Text>
          </Box>
        ))}
      </Box>
    );
  }

  return (
    <Box p={4} bg="white" borderRadius="md" boxShadow="sm">
      <Text fontWeight="bold" mb={3} fontSize="lg">
        Travel Times {origin.label && destination.label && `from ${origin.label} to ${destination.label}`}
      </Text>
      <Stack direction="column" gap={3} align="stretch">
        {Object.entries(MODE_STYLES).map(([mode, { icon: Icon, color, label }]) => (
          <Box key={mode} borderLeftWidth="3px" borderLeftColor={color} pl={3} py={1}>
            <Stack direction="row" gap={3} align="center">
              <Icon color={color} />
              <Text flex={1} fontSize="sm" color="gray.600">
                {label}
              </Text>
              <Text fontWeight="medium">
                {times[mode as keyof TravelTimeResult] || 'N/A'}
              </Text>
            </Stack>
          </Box>
        ))}
      </Stack>
      <Text mt={2} fontSize="xs" color="gray.500" fontStyle="italic">
        Times are approximate and may vary based on traffic conditions
      </Text>
    </Box>
  );
};

export default TravelTimes;
