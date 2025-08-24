import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapboxGL from '@rnmapbox/maps';
import { LocationPosition, Place } from '../types';
import { SearchResult } from '../types';

interface MapMarkersProps {
  userLocation?: LocationPosition;
  selectedLocation?: SearchResult;
  tappedLocation?: [number, number];
  places?: Place[];
  onPlacePress?: (place: Place) => void;
}

export const MapMarkers = ({
  userLocation,
  selectedLocation,
  tappedLocation,
  places = [],
  onPlacePress,
}: MapMarkersProps) => {
  return (
    <>
      {/* User location marker */}
      {userLocation && (
        <MapboxGL.PointAnnotation
          id="userLocation"
          coordinate={[
            userLocation.coords.longitude,
            userLocation.coords.latitude,
          ]}
        >
          <View style={styles.userMarker}>
            <View style={styles.userMarkerInner} />
          </View>
        </MapboxGL.PointAnnotation>
      )}

      {/* Selected search location marker */}
      {selectedLocation && (
        <MapboxGL.PointAnnotation
          id="selectedLocation"
          coordinate={selectedLocation.coordinates}
        >
          <View style={styles.selectedMarker}>
            <Text style={styles.selectedMarkerText}>📍</Text>
          </View>
        </MapboxGL.PointAnnotation>
      )}

      {/* Tapped location marker */}
      {tappedLocation && (
        <MapboxGL.PointAnnotation
          id="tappedLocation"
          coordinate={tappedLocation}
        >
          <View style={styles.tappedMarker}>
            <Text style={styles.tappedMarkerText}>📌</Text>
          </View>
        </MapboxGL.PointAnnotation>
      )}

      {/* Business/Places markers */}
      {places.map(place => (
        <MapboxGL.PointAnnotation
          key={place.place_id}
          id={`place-${place.place_id}`}
          coordinate={[
            place.geometry.location.lng,
            place.geometry.location.lat,
          ]}
          onSelected={() => onPlacePress?.(place)}
        >
          <View style={styles.businessMarker}>
            <Text style={styles.businessMarkerIcon}>{place.icon}</Text>
          </View>
        </MapboxGL.PointAnnotation>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  userMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userMarkerInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  selectedMarker: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedMarkerText: {
    fontSize: 24,
  },
  tappedMarker: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tappedMarkerText: {
    fontSize: 20,
  },
  businessMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  businessMarkerIcon: {
    fontSize: 16,
  },
});
