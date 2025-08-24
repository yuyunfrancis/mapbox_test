// src/components/LocationTest.tsx
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import {
  useLocationPermission,
  useRequestLocationPermission,
} from '../hooks/useLocationPermission';
import { useCurrentLocation } from '../hooks/useCurrentLocation';
import { LocationPermissionStatus } from '../types';

export const LocationTest: React.FC = () => {
  const { data: permission, isLoading: permissionLoading } =
    useLocationPermission();
  const {
    data: location,
    isLoading: locationLoading,
    error,
    refetch,
  } = useCurrentLocation();
  const { requestWithExplanation, openLocationSettings } =
    useRequestLocationPermission();

  const handleRequestPermission = async () => {
    try {
      const result = await requestWithExplanation();
      if (result.isGranted) {
        Alert.alert('Success', 'Location permission granted!');
        // Refetch location data
        refetch();
      } else if (result.status === LocationPermissionStatus.NEVER_ASK_AGAIN) {
        openLocationSettings();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to request location permission');
    }
  };

  const handleGetLocation = () => {
    refetch();
  };

  const renderPermissionStatus = () => {
    if (permissionLoading) {
      return <Text style={styles.status}>Checking permissions...</Text>;
    }

    if (!permission) {
      return (
        <View>
          <Text style={styles.status}>Permission status unknown</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={handleRequestPermission}
          >
            <Text style={styles.buttonText}>Request Permission</Text>
          </TouchableOpacity>
        </View>
      );
    }

    const statusColor = permission.isGranted ? '#4CAF50' : '#F44336';

    return (
      <View style={styles.permissionContainer}>
        <Text style={[styles.status, { color: statusColor }]}>
          Permission: {permission.status}
        </Text>
        <Text style={styles.subStatus}>
          Can ask again: {permission.canAskAgain ? 'Yes' : 'No'}
        </Text>
        {!permission.isGranted && (
          <TouchableOpacity
            style={styles.button}
            onPress={handleRequestPermission}
          >
            <Text style={styles.buttonText}>Request Permission</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const renderLocationStatus = () => {
    if (locationLoading) {
      return <Text style={styles.status}>Getting location...</Text>;
    }

    if (error) {
      const isPermissionError =
        error.message.includes('permission') ||
        error.message.includes('denied');

      return (
        <View>
          <Text style={[styles.status, styles.error]}>
            {isPermissionError ? '🚫 ' : '⚠️ '}
            {error.message}
          </Text>

          {isPermissionError && (
            <View style={styles.permissionHelp}>
              <Text style={styles.helpText}>To fix this:</Text>
              <Text style={styles.helpText}>1. Go to device Settings</Text>
              <Text style={styles.helpText}>2. Find this app</Text>
              <Text style={styles.helpText}>3. Enable Location permission</Text>
              <Text style={styles.helpText}>4. Come back and try again</Text>
            </View>
          )}

          <TouchableOpacity style={styles.button} onPress={handleGetLocation}>
            <Text style={styles.buttonText}>
              {isPermissionError ? 'Try Again' : 'Retry Location'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (!location) {
      return (
        <View>
          <Text style={styles.status}>📍 Ready to get your location</Text>
          <TouchableOpacity style={styles.button} onPress={handleGetLocation}>
            <Text style={styles.buttonText}>Get My Location</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <View style={styles.locationContainer}>
        <Text style={styles.locationTitle}>✅ Current Location:</Text>
        <Text style={styles.coordinate}>
          📍 Lat: {location.coords.latitude.toFixed(6)}
        </Text>
        <Text style={styles.coordinate}>
          📍 Lng: {location.coords.longitude.toFixed(6)}
        </Text>
        <Text style={styles.accuracy}>
          🎯 Accuracy: {location.coords.accuracy.toFixed(0)}m
        </Text>
        <Text style={styles.timestamp}>
          🕒 Updated: {new Date(location.timestamp).toLocaleTimeString()}
        </Text>

        <TouchableOpacity
          style={[styles.button, styles.refreshButton]}
          onPress={handleGetLocation}
        >
          <Text style={styles.buttonText}>🔄 Refresh Location</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Location Test</Text>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Permission Status</Text>
        {renderPermissionStatus()}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Location Data</Text>
        {renderLocationStatus()}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
  },
  section: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 15,
    color: '#333',
  },
  permissionContainer: {
    alignItems: 'flex-start',
  },
  status: {
    fontSize: 16,
    marginBottom: 5,
  },
  subStatus: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  locationContainer: {
    alignItems: 'flex-start',
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  coordinate: {
    fontSize: 14,
    fontFamily: 'monospace',
    marginBottom: 5,
    color: '#333',
  },
  accuracy: {
    fontSize: 14,
    marginTop: 10,
    color: '#666',
  },
  timestamp: {
    fontSize: 12,
    marginTop: 5,
    color: '#999',
  },
  refreshButton: {
    backgroundColor: '#34C759',
    marginTop: 10,
  },
  permissionHelp: {
    backgroundColor: '#FFF3CD',
    padding: 15,
    borderRadius: 8,
    marginVertical: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#FFC107',
  },
  helpText: {
    fontSize: 14,
    color: '#856404',
    marginBottom: 2,
  },
  error: {
    color: '#F44336',
  },
});
