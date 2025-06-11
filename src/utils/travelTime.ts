interface TravelTimeResult {
  driving: string;
  bicycling: string;
  transit: string;
}

export const getTravelTimes = async (
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number }
): Promise<TravelTimeResult> => {
  if (!window.google || !google.maps) {
    return {
      driving: 'N/A',
      bicycling: 'N/A',
      transit: 'N/A'
    };
  }

  const service = new google.maps.DistanceMatrixService();
  
  try {
    const response = await service.getDistanceMatrix({
      origins: [new google.maps.LatLng(origin.lat, origin.lng)],
      destinations: [new google.maps.LatLng(destination.lat, destination.lng)],
      travelMode: google.maps.TravelMode.DRIVING,
      unitSystem: google.maps.UnitSystem.METRIC,
    });

    const drivingTime = response.rows[0]?.elements[0]?.duration?.text || 'N/A';
    
    // Get bicycling time
    const bikeResponse = await service.getDistanceMatrix({
      origins: [new google.maps.LatLng(origin.lat, origin.lng)],
      destinations: [new google.maps.LatLng(destination.lat, destination.lng)],
      travelMode: google.maps.TravelMode.BICYCLING,
      unitSystem: google.maps.UnitSystem.METRIC,
    });
    const bikeTime = bikeResponse.rows[0]?.elements[0]?.duration?.text || 'N/A';

    // Get transit time
    const transitResponse = await service.getDistanceMatrix({
      origins: [new google.maps.LatLng(origin.lat, origin.lng)],
      destinations: [new google.maps.LatLng(destination.lat, destination.lng)],
      travelMode: google.maps.TravelMode.TRANSIT,
      unitSystem: google.maps.UnitSystem.METRIC,
    });
    const transitTime = transitResponse.rows[0]?.elements[0]?.duration?.text || 'N/A';

    return {
      driving: drivingTime,
      bicycling: bikeTime,
      transit: transitTime,
    };
  } catch (error) {
    console.error('Error getting travel times:', error);
    return {
      driving: 'N/A',
      bicycling: 'N/A',
      transit: 'N/A'
    };
  }
};
