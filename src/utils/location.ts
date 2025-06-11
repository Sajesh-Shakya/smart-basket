const LOCATION_KEY = 'userLocation';

export interface UserLocation {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export const storeUserLocation = (latitude: number, longitude: number): void => {
  if (typeof window === 'undefined') return;
  
  const location: UserLocation = {
    latitude,
    longitude,
    timestamp: Date.now()
  };
  
  localStorage.setItem(LOCATION_KEY, JSON.stringify(location));
};

export const getUserLocation = (): UserLocation | null => {
  if (typeof window === 'undefined') return null;
  
  const stored = localStorage.getItem(LOCATION_KEY);
  return stored ? JSON.parse(stored) : null;
};

export const getLocationFromBrowser = (): Promise<{latitude: number; longitude: number}> => {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !navigator?.geolocation) {
      reject(new Error('Geolocation is not available'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        try {
          const { latitude, longitude } = position.coords;
          storeUserLocation(latitude, longitude);
          resolve({ latitude, longitude });
        } catch (error) {
          // Silently fail if there's an error storing the location
          resolve({ latitude: 0, longitude: 0 });
        }
      },
      () => {
        // Silently reject without logging to console
        reject(new Error('Location access not available'));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 1000 * 60 * 5, // 5 minutes
      }
    );
  });
};
