import { useQuery } from '@tanstack/react-query';
import { Platform, PermissionsAndroid } from 'react-native';
import Geolocation from 'react-native-geolocation-service';
import { queryKeys } from '../utils/queryClient';
import { LocationPosition } from '../types';

const requestLocationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') {
    // iOS handles permission automatically when getCurrentPosition is called
    return true;
  }

  try {
    // First check if permission is already granted
    const hasPermission = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );

    if (hasPermission) {
      return true;
    }

    // Request permission if not granted
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission Required',
        message:
          'This app needs access to your location to show you on the map and find nearby places.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'Allow',
      },
    );

    console.log('Permission result:', granted);
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch (err) {
    console.error('Permission request error:', err);
    return false;
  }
};

const getCurrentPosition = async (): Promise<LocationPosition> => {
  return new Promise(async (resolve, reject) => {
    try {
      // Request permission first
      const hasPermission = await requestLocationPermission();
      console.log('Has location permission:', hasPermission);

      if (!hasPermission) {
        reject(
          new Error(
            'Location permission denied. Please grant location access in app settings.',
          ),
        );
        return;
      }

      Geolocation.getCurrentPosition(
        position => {
          console.log('Location received:', position);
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
          console.error('Geolocation error:', error);
          let errorMessage = 'Failed to get location';

          switch (error.code) {
            case 1:
              errorMessage =
                'Location permission denied. Please enable location access in Settings.';
              break;
            case 2:
              errorMessage =
                'Location not available. Please check your GPS settings.';
              break;
            case 3:
              errorMessage = 'Location request timed out. Please try again.';
              break;
            default:
              errorMessage = `Location error: ${error.message}`;
          }

          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: true,
          timeout: 20000, // Increased timeout
          maximumAge: 10000,
          distanceFilter: 0,
          forceRequestLocation: true,
          forceLocationManager: false,
          showLocationDialog: true,
        },
      );
    } catch (error) {
      console.error('getCurrentPosition error:', error);
      reject(new Error('Failed to initialize location service'));
    }
  });
};

export const useCurrentLocation = () => {
  return useQuery({
    queryKey: queryKeys.location.current(),
    queryFn: getCurrentPosition,
    staleTime: 30 * 1000, // 30 seconds

    retry: (failureCount, error) => {
      // Don't retry permission errors
      if (
        error.message.includes('permission') ||
        error.message.includes('denied')
      ) {
        return false;
      }
      // Retry other errors up to 2 times
      return failureCount < 2;
    },
    retryDelay: 2000,
  });
};

// Hook for continuous location tracking
export const useLocationTracking = (enabled: boolean = true) => {
  return useQuery({
    queryKey: queryKeys.location.tracking(enabled),
    queryFn: getCurrentPosition,
    enabled: enabled,
    refetchInterval: 30 * 1000, // Update every 30 seconds
    staleTime: 10 * 1000, // 10 seconds
  });
};
