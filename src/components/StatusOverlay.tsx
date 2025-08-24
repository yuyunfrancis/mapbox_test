import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface StatusOverlayProps {
  isLoading: boolean;
  error: Error | null;
  onRetry: () => void;
}

export const StatusOverlay = ({
  isLoading,
  error,
  onRetry,
}: StatusOverlayProps) => {
  if (!isLoading && !error) {
    return null;
  }

  return (
    <View style={styles.statusOverlay}>
      {isLoading && (
        <Text style={styles.statusText}>Getting your location...</Text>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Location Error</Text>
          <TouchableOpacity style={styles.retryButton} onPress={onRetry}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  statusOverlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 8,
    padding: 15,
    zIndex: 999,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
  },
  errorContainer: {
    alignItems: 'center',
  },
  errorText: {
    color: '#FF6B6B',
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 6,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
