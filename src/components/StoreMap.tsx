"use client"

import { Box } from "@chakra-ui/react"
import { GoogleMap, LoadScript, Marker } from "@react-google-maps/api"
import React from "react"

const containerStyle = {
  width: "100%",
  height: "100%",
  borderRadius: "8px",
}

// Default center set to Oxford, UK
const defaultCenter = {
  lat: 51.752022,
  lng: -1.257677,
}

interface StoreMapProps {
  lat: number
  lng: number
  storeName?: string
}

const StoreMap: React.FC<StoreMapProps> = ({
  lat = defaultCenter.lat,
  lng = defaultCenter.lng,
  storeName = "Store Location",
}) => {
  const center = { lat, lng }

  return (
    <Box width="100%">
      <Box width="100%" position="relative" paddingBottom="100%" borderRadius="md" overflow="hidden" boxShadow="md">
        <Box position="absolute" top={0} left={0} right={0} bottom={0}>
          <LoadScript googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""}>
            <GoogleMap mapContainerStyle={containerStyle} center={center} zoom={15}>
              <Marker position={center} label={storeName} />
            </GoogleMap>
          </LoadScript>
        </Box>
      </Box>
    </Box>
  )
}

export default StoreMap
