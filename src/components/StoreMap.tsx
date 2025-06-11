"use client"

import { Box } from "@chakra-ui/react"
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api"
import React from "react"

const containerStyle = {
  width: "100%",
  height: "100%",
  borderRadius: "8px",
}

interface StoreMapProps {
  lat: number
  lng: number
  storeName?: string
}

const StoreMap = React.memo(({ lat, lng, storeName = "Store Location" }: StoreMapProps) => {
  const mapRef = React.useRef<google.maps.Map | null>(null)
  const center = React.useMemo(() => ({ lat, lng }), [lat, lng])

  const onLoad = React.useCallback((map: google.maps.Map) => {
    mapRef.current = map
  }, [])

  // Update the map when the store changes
  React.useEffect(() => {
    if (mapRef.current) {
      mapRef.current.panTo(center)
    }
  }, [center])

  return (
    <Box width="100%">
      <Box width="100%" position="relative" paddingBottom="100%" borderRadius="md" overflow="hidden" boxShadow="md">
        <Box position="absolute" top={0} left={0} right={0} bottom={0}>
          <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""}>
            <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={15} onLoad={onLoad}>
              <Marker position={center} label={storeName} />
            </GoogleMap>
          </LoadScript>
        </Box>
      </Box>
    </Box>
  )
})

StoreMap.displayName = "StoreMap"

export default StoreMap
