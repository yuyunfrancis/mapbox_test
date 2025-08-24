import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';

interface MapControlsProps {
  isLoading: boolean;
  hasLocation: boolean;
  showingPlaces: boolean;
  onCenterOnUser: () => void;
  onTogglePlaces: () => void;
}

export const MapControls = ({
  isLoading,
  hasLocation,
  showingPlaces,
  onCenterOnUser,
  onTogglePlaces,
}: MapControlsProps) => {
  return (
    <View style={styles.controls}>
      {/* Center on user button */}
      <TouchableOpacity
        style={[styles.controlButton, isLoading && styles.controlButtonLoading]}
        onPress={onCenterOnUser}
        disabled={isLoading}
      >
        <Text style={styles.controlButtonText}>
          {isLoading ? '...' : hasLocation ? '📍' : '🔄'}
        </Text>
      </TouchableOpacity>

      {/* Show/Hide places button */}
      {hasLocation && (
        <TouchableOpacity
          style={[
            styles.controlButton,
            styles.placesButton,
            showingPlaces && styles.placesButtonActive,
          ]}
          onPress={onTogglePlaces}
        >
          <Text style={styles.controlButtonText}>
            {showingPlaces ? '🏪' : '🔍'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  controls: {
    position: 'absolute',
    bottom: 100,
    right: 20,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  controlButtonLoading: {
    backgroundColor: '#F0F0F0',
  },
  placesButton: {
    backgroundColor: '#FFFFFF',
  },
  placesButtonActive: {
    backgroundColor: '#4CAF50',
  },
  controlButtonText: {
    fontSize: 18,
  },
});
