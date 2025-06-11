import { useState, useEffect, useCallback } from 'react';

type Location = {
  lat: number;
  lng: number;
  label: string;
};

const DEFAULT_LOCATION: Location = {
  lat: 51.752022,
  lng: -1.257677,
  label: 'Default Location (Oxford)'
};

export function useUserLocation() {
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUsingDefaultLocation, setIsUsingDefaultLocation] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Helper function to get user-friendly geolocation error messages
  const getGeolocationErrorMessage = (code: number): string => {
    switch(code) {
      case 1: // PERMISSION_DENIED
        return 'Location access was denied. Using default location.';
      case 2: // POSITION_UNAVAILABLE
        return 'Location information is unavailable. Using default location.';
      case 3: // TIMEOUT
        return 'The request to get user location timed out. Using default location.';
      default:
        return 'An unknown error occurred while getting your location. Using default location.';
    }
  };

  // Get stored user location from localStorage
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

  // Fetch user's current location
  const fetchUserLocation = useCallback(async (): Promise<Location | null> => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      console.warn('Geolocation is not supported by your browser');
      return null;
    }

    // Try to get stored location first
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
    try {
      const permissionStatus = await navigator.permissions?.query({ name: 'geolocation' });
      if (permissionStatus?.state === 'denied') {
        console.log('Geolocation permission denied');
        return null;
      }
    } catch (e) {
      console.warn('Error checking geolocation permission:', e);
    }

    // If no stored location, try to get current location
    try {
      console.log('Requesting current location...');
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve,
          reject,
          { 
            enableHighAccuracy: true,
            timeout: 10000, // 10 seconds
            maximumAge: 5 * 60 * 1000 // 5 minutes
          }
        );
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
      let isPermissionDenied = false;
      
      if (error instanceof Error) {
        errorMessage = error.message;
        // Check if it's a GeolocationPositionError
        if ('code' in error) {
          const errorCode = (error as any).code;
          errorMessage = getGeolocationErrorMessage(errorCode);
          isPermissionDenied = errorCode === 1 || errorMessage.includes('denied');
        } else if (error.message === 'PERMISSION_DENIED') {
          isPermissionDenied = true;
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
        error: error instanceof Error ? error.toString() : error
      });
      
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
        setIsLoading(true);
        setError(null);
        
        // Try to get current location
        const location = await fetchUserLocation();
        
        if (location) {
          setUserLocation(location);
          setIsUsingDefaultLocation(false);
        } else {
          // Use default location if we can't get user's location
          setUserLocation(DEFAULT_LOCATION);
          setIsUsingDefaultLocation(true);
          setError('Using default location. Enable location services for accurate travel times.');
        }
      } catch (error) {
        console.error('Error loading user location:', error);
        setUserLocation(DEFAULT_LOCATION);
        setIsUsingDefaultLocation(true);
        setError('Error getting your location. Using default location.');
      } finally {
        setIsLoading(false);
      }
    };

    loadUserLocation();
  }, [fetchUserLocation]);

  return {
    userLocation,
    isLoading,
    isUsingDefaultLocation,
    error,
    defaultLocation: DEFAULT_LOCATION
  };
}
