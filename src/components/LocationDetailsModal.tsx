import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { LocationDetails } from '../services/reverseGeocodingService';

interface LocationDetailsModalProps {
  visible: boolean;
  locationDetails: LocationDetails | null;
  isLoading: boolean;
  error: Error | null;
  onClose: () => void;
}

export const LocationDetailsModal = ({
  visible,
  locationDetails,
  isLoading,
  error,
  onClose,
}: LocationDetailsModalProps) => {
  const formatCoordinates = (coords: [number, number]) => {
    const [lng, lat] = coords;
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Location Details</Text>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Text style={styles.closeButtonText}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {isLoading && (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>
                Getting location details...
              </Text>
            </View>
          )}

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>❌ {error.message}</Text>
            </View>
          )}

          {locationDetails && (
            <View style={styles.detailsContainer}>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📍 Location</Text>
                <Text style={styles.locationName}>{locationDetails.name}</Text>
                <Text style={styles.locationAddress}>
                  {locationDetails.address}
                </Text>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>📊 Coordinates</Text>
                <Text style={styles.coordinatesText}>
                  {formatCoordinates(locationDetails.coordinates)}
                </Text>
              </View>

              {locationDetails.properties.category && (
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>🏷️ Category</Text>
                  <Text style={styles.categoryText}>
                    {locationDetails.properties.category}
                  </Text>
                </View>
              )}

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>🗺️ Address Components</Text>

                {locationDetails.properties.street && (
                  <View style={styles.addressRow}>
                    <Text style={styles.addressLabel}>Street:</Text>
                    <Text style={styles.addressValue}>
                      {locationDetails.properties.street}
                    </Text>
                  </View>
                )}

                {locationDetails.properties.city && (
                  <View style={styles.addressRow}>
                    <Text style={styles.addressLabel}>City:</Text>
                    <Text style={styles.addressValue}>
                      {locationDetails.properties.city}
                    </Text>
                  </View>
                )}

                {locationDetails.properties.state && (
                  <View style={styles.addressRow}>
                    <Text style={styles.addressLabel}>State:</Text>
                    <Text style={styles.addressValue}>
                      {locationDetails.properties.state}
                    </Text>
                  </View>
                )}

                {locationDetails.properties.country && (
                  <View style={styles.addressRow}>
                    <Text style={styles.addressLabel}>Country:</Text>
                    <Text style={styles.addressValue}>
                      {locationDetails.properties.country}
                    </Text>
                  </View>
                )}

                {locationDetails.properties.postalCode && (
                  <View style={styles.addressRow}>
                    <Text style={styles.addressLabel}>Postal Code:</Text>
                    <Text style={styles.addressValue}>
                      {locationDetails.properties.postalCode}
                    </Text>
                  </View>
                )}
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    padding: 20,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#D32F2F',
    textAlign: 'center',
  },
  detailsContainer: {
    flex: 1,
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  locationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 5,
  },
  locationAddress: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  coordinatesText: {
    fontSize: 14,
    fontFamily: 'monospace',
    color: '#333',
    backgroundColor: '#F8F8F8',
    padding: 10,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: '500',
  },
  addressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  addressLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
    flex: 1,
  },
  addressValue: {
    fontSize: 14,
    color: '#333',
    flex: 2,
    textAlign: 'right',
  },
});
