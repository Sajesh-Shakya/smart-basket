"use client";

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GoogleMap, Marker, DirectionsRenderer, useJsApiLoader } from '@react-google-maps/api';
import { Box, Spinner, Text } from '@chakra-ui/react';

// Define component props
type StoreMapProps = {
  lat?: number | string;
  lng?: number | string;
  storeName?: string;
};

// Define the Location type
type Location = {
  lat: number;
  lng: number;
  label: string;
};

const containerStyle = {
  width: '100%',
  height: '400px',
  borderRadius: '8px',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
};

const mapOptions: google.maps.MapOptions = {
  zoomControl: true,
  mapTypeControl: true,
  fullscreenControl: true,
  streetViewControl: true,
  styles: [
    {
      featureType: 'poi',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }]
    },
    {
      featureType: 'transit',
      elementType: 'labels',
      stylers: [{ visibility: 'off' }]
    }
  ]
};

// Default to Oxford city center if location is not available
const DEFAULT_LOCATION: Location = {
  lat: 51.752022,
  lng: -1.257677,
  label: 'Default Location'
};

const StoreMap: React.FC<StoreMapProps> = ({
  lat = DEFAULT_LOCATION.lat, 
  lng = DEFAULT_LOCATION.lng, 
  storeName = "Store Location" 
}) => {
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingDefaultLocation, setIsUsingDefaultLocation] = useState(false);
  const [directions, setDirections] = useState<google.maps.DirectionsResult | null>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  const { isLoaded: isGoogleMapsLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries: ['places', 'geometry', 'routes']
  });

  // Initialize Distance Matrix service
  useEffect(() => {
    if (isGoogleMapsLoaded) {
      // Ensure DistanceMatrixService is available
      if (!window.google?.maps?.DistanceMatrixService) {
        console.error('DistanceMatrixService is not available');
        return;
      }
    }
  }, [isGoogleMapsLoaded]);

  useEffect(() => {
    if (isGoogleMapsLoaded) {
      // Ensure DistanceMatrixService is available
      if (!window.google?.maps?.DistanceMatrixService) {
        console.error('DistanceMatrixService is not available');
        return;
      }
    }
  }, [isGoogleMapsLoaded]);

  // Helper function to get user's location from localStorage if available
  const getStoredUserLocation = useCallback((): { latitude: number; longitude: number } | null => {
    if (typeof window === 'undefined') return null;
    
    try {
      const savedLocation = localStorage.getItem('userLocation');
      if (savedLocation) {
        const { latitude, longitude } = JSON.parse(savedLocation);
        if (typeof latitude === 'number' && typeof longitude === 'number') {
          return { latitude, longitude };
        }
      }
    } catch (error) {
      console.error('Error reading user location from localStorage:', error);
    }
    return null;
  }, []);

  // Convert store location to numbers and handle invalid values
  const storeLocation = useMemo<Location>(() => {
    const numLat = Number(lat);
    const numLng = Number(lng);
    
    // If either coordinate is invalid, use default location
    if (isNaN(numLat) || isNaN(numLng)) {
      console.warn('Invalid coordinates provided, using default location');
      return { ...DEFAULT_LOCATION, label: storeName };
    }
    
    return {
      lat: numLat,
      lng: numLng,
      label: storeName || 'Store Location'
    };
  }, [lat, lng, storeName]);

  // Helper function to get user-friendly geolocation error messages
  const getGeolocationErrorMessage = (code: number): string => {
    switch(code) {
      case 1: // PERMISSION_DENIED
        return 'Location access was denied. Please enable location services in your browser settings.';
      case 2: // POSITION_UNAVAILABLE
        return 'Location information is unavailable.';
      case 3: // TIMEOUT
        return 'The request to get user location timed out.';
      default:
        return 'An unknown error occurred while getting your location.';
    }
  };

  // Get user's current location with improved error handling
  const fetchUserLocation = useCallback(async (): Promise<Location | null> => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      console.warn('Geolocation is not supported by your browser');
      return null;
    }

    // Try to get stored location first (even if geolocation is denied)
    const storedLocation = getStoredUserLocation();
    if (storedLocation?.latitude && storedLocation?.longitude) {
      console.log('Using stored user location');
      return {
        lat: storedLocation.latitude,
        lng: storedLocation.longitude,
        label: 'Your Location'
      };
    }

    // Check if geolocation is denied
    const permissionStatus = await navigator.permissions?.query({ name: 'geolocation' });
    if (permissionStatus?.state === 'denied') {
      console.log('Geolocation permission denied');
      return null;
    }

    console.log('Requesting current location...');
    
    // If no stored location, try to get current location
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        const errorHandler = (error: GeolocationPositionError) => {
          console.warn('Geolocation error:', {
            code: error.code,
            message: getGeolocationErrorMessage(error.code),
            error
          });
          reject(error);
        };

        navigator.permissions?.query({ name: 'geolocation' }).then(permissionStatus => {
          if (permissionStatus.state === 'denied') {
            console.log('Geolocation permission denied');
            reject(new Error('PERMISSION_DENIED'));
            return;
          }

          navigator.geolocation.getCurrentPosition(
            (pos) => {
              console.log('Got position:', pos);
              resolve(pos);
            },
            errorHandler,
            { 
              enableHighAccuracy: true,
              timeout: 10000, // 10 seconds
              maximumAge: 5 * 60 * 1000 // 5 minutes
            }
          );
        });
      });

      if (!position?.coords) {
        console.warn('No coordinates in position object');
        return null;
      }

      const { latitude, longitude } = position.coords;
      
      if (typeof latitude !== 'number' || typeof longitude !== 'number') {
        console.warn('Invalid coordinates received:', { latitude, longitude });
        return null;
      }

      // Save to localStorage for future use
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem('userLocation', 
            JSON.stringify({ latitude, longitude })
          );
          console.log('Saved location to localStorage');
        } catch (storageError) {
          console.warn('Failed to save location to localStorage:', storageError);
        }
      }
      
      return {
        lat: latitude,
        lng: longitude,
        label: 'Your Location'
      };
      
    } catch (error) {
      // Handle different types of errors
      let errorMessage = 'Unknown error';
      let errorCode = 'UNKNOWN';
      let isPermissionDenied = false;
      
      if (error instanceof Error) {
        errorMessage = error.message;
        // Check if it's a GeolocationPositionError
        if ('code' in error && typeof error.code === 'number') {
          errorCode = String(error.code);
          errorMessage = getGeolocationErrorMessage(error.code);
          isPermissionDenied = errorCode === '1' || errorMessage.includes('denied');
        } else if (error.message === 'PERMISSION_DENIED') {
          isPermissionDenied = true;
          errorCode = '1';
          errorMessage = getGeolocationErrorMessage(1);
        }
      } else if (typeof error === 'string') {
        errorMessage = error;
        isPermissionDenied = error.includes('denied') || error.includes('DENIED');
      } else if (error && typeof error === 'object') {
        errorMessage = JSON.stringify(error);
        isPermissionDenied = errorMessage.includes('denied') || errorMessage.includes('DENIED');
      }
      
      console.error('Error getting user location:', {
        message: errorMessage,
        code: errorCode,
        isPermissionDenied,
        error: error instanceof Error ? error.toString() : error
      });
      
      // Set flag to show we're using default location due to error
      setIsUsingDefaultLocation(true);
      
      // If permission is explicitly denied, clear any stored location
      if (isPermissionDenied && typeof window !== 'undefined') {
        try {
          localStorage.removeItem('userLocation');
          console.log('Cleared stored location due to permission denied');
        } catch (storageError) {
          console.warn('Failed to clear stored location:', storageError);
        }
      }
      
      return null;
    }
  }, [getStoredUserLocation]);
  


  // Load user location when component mounts
  useEffect(() => {
    const loadUserLocation = async () => {
      try {
        // Set default location immediately
        setUserLocation(DEFAULT_LOCATION);
        setIsUsingDefaultLocation(true);
        
        // Try to get current location
        const location = await fetchUserLocation();
        if (location) {
          setUserLocation(location);
          setIsUsingDefaultLocation(false);
        } else {
          setUserLocation(storeLocation);
          setIsUsingDefaultLocation(true);
        }
      } catch (error) {
        console.error('Error loading user location:', error);
        setUserLocation(storeLocation);
        setIsUsingDefaultLocation(true);
      } finally {
        setIsLoading(false);
      }
    };

    loadUserLocation();
  }, [fetchUserLocation, storeLocation]);

  // Load directions when user location is available
  useEffect(() => {
    if (!userLocation || !isMapLoaded || !isGoogleMapsLoaded) return;

    const directionsService = new google.maps.DirectionsService();
    
    directionsService.route(
      {
        origin: userLocation,
        destination: storeLocation,
        travelMode: google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          setDirections(result);
        } else {
          console.error('Error fetching directions:', status);
          setDirections(null);
        }
      }
    );
  }, [userLocation, storeLocation, isMapLoaded, isGoogleMapsLoaded]);

  // Handle map load
  const onLoad = useCallback(() => {
    setIsMapLoaded(true);
  }, []);

  if (isLoading || !isGoogleMapsLoaded) {
    return (
      <Box width="100%" height="400px" display="flex" alignItems="center" justifyContent="center">
        <Spinner size="xl" />
      </Box>
    );
  }

  const center = userLocation || storeLocation;

  return (
    <Box width="100%" height="100%" position="relative">
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={15}
        options={mapOptions}
        onLoad={onLoad}
      >
        {/* Store Marker */}
        <Marker
          position={{
            lat: storeLocation.lat,
            lng: storeLocation.lng
          }}
          label={storeLocation.label}
          icon={{
            url: 'https://maps.google.com/mapfiles/ms/icons/blue-dot.png',
          }}
        />

        {/* User Location Marker */}
        {userLocation && !isUsingDefaultLocation && (
          <Marker
            position={{
              lat: userLocation.lat,
              lng: userLocation.lng
            }}
            label="You"
            icon={{
              url: 'https://maps.google.com/mapfiles/ms/icons/green-dot.png',
            }}
          />
        )}

        {/* Directions */}
        {directions && (
          <DirectionsRenderer
            directions={directions}
            options={{
              suppressMarkers: true,
              polylineOptions: {
                strokeColor: '#1976D2',
                strokeWeight: 5,
                strokeOpacity: 0.8,
              },
            }}
          />
        )}
      </GoogleMap>

      {isUsingDefaultLocation && (
        <Box 
          position="absolute" 
          top="10px" 
          left="50%" 
          transform="translateX(-50%)"
          backgroundColor="white"
          padding="8px 16px"
          borderRadius="4px"
          boxShadow="0 2px 6px rgba(0,0,0,0.3)"
          zIndex={1}
          maxWidth="80%"
          textAlign="center"
        >
          <Text fontSize="xs" color="blue.600">
            Showing {DEFAULT_LOCATION.label} as starting point
          </Text>
        </Box>
      )}


    </Box>
  );
};

export default React.memo(StoreMap);
