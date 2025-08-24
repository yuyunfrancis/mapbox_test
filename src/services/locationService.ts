import Geolocation from 'react-native-geolocation-service';
import {
  LocationPosition,
  LocationTrackingOptions,
  LocationAccuracy,
} from '../types';

class LocationService {
  private watchId: number | null = null;
  private isTracking: boolean = false;

  // Convert accuracy enum to react-native-geolocation-service options
  private getLocationOptions(
    accuracy: LocationAccuracy = LocationAccuracy.HIGH,
  ) {
    const baseOptions = {
      forceRequestLocation: true,
      forceLocationManager: false,
      showLocationDialog: true,
      enableHighAccuracy: true,
      distanceFilter: 0,
    };

    switch (accuracy) {
      case LocationAccuracy.HIGH:
        return {
          ...baseOptions,
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
          distanceFilter: 0,
        };
      case LocationAccuracy.BALANCED:
        return {
          ...baseOptions,
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000,
          distanceFilter: 10,
        };
      case LocationAccuracy.LOW:
        return {
          ...baseOptions,
          enableHighAccuracy: false,
          timeout: 5000,
          maximumAge: 60000,
          distanceFilter: 100,
        };
      case LocationAccuracy.PASSIVE:
        return {
          ...baseOptions,
          enableHighAccuracy: false,
          timeout: 30000,
          maximumAge: 300000,
          distanceFilter: 1000,
        };
      default:
        return baseOptions;
    }
  }

  async getCurrentLocation(
    accuracy: LocationAccuracy = LocationAccuracy.HIGH,
  ): Promise<LocationPosition> {
    const options = this.getLocationOptions(accuracy);

    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        position => {
          resolve({
            coords: {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              altitude: position.coords.altitude,
              accuracy: position.coords.accuracy,
              altitudeAccuracy: position.coords.altitudeAccuracy ?? null,
              heading: position.coords.heading,
              speed: position.coords.speed,
            },
            timestamp: position.timestamp,
          });
        },
        error => {
          console.error('Location Service Error:', error);
          reject(new Error(`Location error: ${error.message}`));
        },
        options,
      );
    });
  }

  startTracking(
    onLocationUpdate: (location: LocationPosition) => void,
    onError: (error: Error) => void,
    options: Partial<LocationTrackingOptions> = {},
  ): void {
    if (this.isTracking) {
      this.stopTracking();
    }

    const trackingOptions = this.getLocationOptions(options.accuracy);

    this.watchId = Geolocation.watchPosition(
      position => {
        const location: LocationPosition = {
          coords: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            altitude: position.coords.altitude,
            accuracy: position.coords.accuracy,
            altitudeAccuracy: position.coords.altitudeAccuracy ?? null,
            heading: position.coords.heading,
            speed: position.coords.speed,
          },
          timestamp: position.timestamp,
        };
        onLocationUpdate(location);
      },
      error => {
        console.error('Location Tracking Error:', error);
        onError(new Error(`Location tracking error: ${error.message}`));
      },
      {
        ...trackingOptions,
        distanceFilter: options.distanceFilter || 10, // meters
        interval: options.updateInterval || 30000, // 30 seconds
        fastestInterval: options.fastestInterval || 10000, // 10 seconds
      },
    );

    this.isTracking = true;
  }

  stopTracking(): void {
    if (this.watchId !== null) {
      Geolocation.clearWatch(this.watchId);
      this.watchId = null;
      this.isTracking = false;
    }
  }

  isCurrentlyTracking(): boolean {
    return this.isTracking;
  }

  // Utility function to calculate distance between two coordinates
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
  }

  // Check if device has location services enabled
  async hasLocationEnabled(): Promise<boolean> {
    try {
      // This is a simple check
      const position = await this.getCurrentLocation(LocationAccuracy.LOW);
      return true;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const locationService = new LocationService();
export default locationService;
