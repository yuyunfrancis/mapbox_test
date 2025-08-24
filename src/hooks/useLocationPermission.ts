import { useQuery } from '@tanstack/react-query';
import { Platform, Alert, Linking, PermissionsAndroid } from 'react-native';
import { queryKeys } from '../utils/queryClient';
import { LocationPermissionStatus, LocationPermissionState } from '../types';

const checkLocationPermission = async (): Promise<LocationPermissionState> => {
  try {
    if (Platform.OS === 'ios') {
      return {
        status: LocationPermissionStatus.GRANTED,
        canAskAgain: true,
        isGranted: true,
      };
    }

    // Android permission check
    const granted = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );

    return {
      status: granted
        ? LocationPermissionStatus.GRANTED
        : LocationPermissionStatus.DENIED,
      canAskAgain: !granted,
      isGranted: granted,
    };
  } catch (error) {
    console.error('Error checking location permission:', error);
    return {
      status: LocationPermissionStatus.UNKNOWN,
      canAskAgain: false,
      isGranted: false,
    };
  }
};

export const useLocationPermission = () => {
  return useQuery({
    queryKey: queryKeys.location.permissions(),
    queryFn: checkLocationPermission,
    staleTime: 30 * 1000, // 30 seconds
  });
};

export const useRequestLocationPermission = () => {
  const requestPermission = async (): Promise<LocationPermissionState> => {
    try {
      if (Platform.OS === 'ios') {
        return {
          status: LocationPermissionStatus.GRANTED,
          canAskAgain: true,
          isGranted: true,
        };
      }

      // Android permission request
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message:
            'This app needs access to your location to show you on the map and find nearby places.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );

      const isGranted = granted === PermissionsAndroid.RESULTS.GRANTED;
      return {
        status: isGranted
          ? LocationPermissionStatus.GRANTED
          : LocationPermissionStatus.DENIED,
        canAskAgain: granted !== PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN,
        isGranted,
      };
    } catch (error) {
      console.error('Error requesting location permission:', error);
      return {
        status: LocationPermissionStatus.UNKNOWN,
        canAskAgain: false,
        isGranted: false,
      };
    }
  };

  const requestWithExplanation = async (): Promise<LocationPermissionState> => {
    return new Promise(resolve => {
      Alert.alert(
        'Location Access',
        'This app needs location access to show your position on the map and find nearby places.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () =>
              resolve({
                status: LocationPermissionStatus.DENIED,
                canAskAgain: true,
                isGranted: false,
              }),
          },
          {
            text: 'Allow',
            onPress: async () => {
              const result = await requestPermission();
              resolve(result);
            },
          },
        ],
      );
    });
  };

  const openLocationSettings = () => {
    Alert.alert(
      'Location Permission Required',
      'Please enable location access in Settings to use this feature.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Open Settings', onPress: () => Linking.openSettings() },
      ],
    );
  };

  return {
    requestPermission,
    requestWithExplanation,
    openLocationSettings,
  };
};
