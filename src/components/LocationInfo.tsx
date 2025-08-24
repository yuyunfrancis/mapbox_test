import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LocationPosition, SearchResult } from '../types';

interface LocationInfoProps {
  userLocation?: LocationPosition;
  selectedLocation?: SearchResult;
  tappedCoordinates?: [number, number];
  onShowDetails: () => void;
}

export const LocationInfo = ({
  userLocation,
  selectedLocation,
  tappedCoordinates,
  onShowDetails,
}: LocationInfoProps) => {
  if (!userLocation && !selectedLocation && !tappedCoordinates) {
    return null;
  }

  const renderContent = () => {
    if (selectedLocation) {
      return (
        <>
          <Text style={styles.locationText}>🔍 {selectedLocation.name}</Text>
          <Text style={styles.accuracyText}>{selectedLocation.address}</Text>
        </>
      );
    }

    if (tappedCoordinates) {
      return (
        <>
          <Text style={styles.locationText}>
            📌 {tappedCoordinates[1].toFixed(4)},{' '}
            {tappedCoordinates[0].toFixed(4)}
          </Text>
          <TouchableOpacity onPress={onShowDetails}>
            <Text style={styles.detailsLink}>Tap for details →</Text>
          </TouchableOpacity>
        </>
      );
    }

    if (userLocation) {
      return (
        <>
          <Text style={styles.locationText}>
            📍 {userLocation.coords.latitude.toFixed(4)},{' '}
            {userLocation.coords.longitude.toFixed(4)}
          </Text>
          <Text style={styles.accuracyText}>
            Accuracy: {userLocation.coords.accuracy.toFixed(0)}m
          </Text>
        </>
      );
    }

    return null;
  };

  return <View style={styles.locationInfo}>{renderContent()}</View>;
};

const styles = StyleSheet.create({
  locationInfo: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 8,
    padding: 10,
  },
  locationText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'monospace',
  },
  accuracyText: {
    color: '#CCCCCC',
    fontSize: 10,
    marginTop: 2,
  },
  detailsLink: {
    color: '#4FC3F7',
    fontSize: 11,
    marginTop: 4,
    textDecorationLine: 'underline',
  },
});
