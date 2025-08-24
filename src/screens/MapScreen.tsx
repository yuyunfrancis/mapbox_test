import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Keyboard,
  FlatList,
  TextInput,
} from 'react-native';
import MapboxGL from '@rnmapbox/maps';
import { useCurrentLocation } from '../hooks/useCurrentLocation';
import { SearchResult } from '../types';
import { useLocationSearch } from '../hooks/useSearch';

MapboxGL.setAccessToken(
  'pk.eyJ1IjoiZnJhbmNpc2JlcmkiLCJhIjoiY21jYmhmenJ3MGU2dTJrb3A1bXA0MzA5eiJ9.Kn0A8SGppNMmCbJxWJ_DDw',
);

MapboxGL.setTelemetryEnabled(false);
MapboxGL.setWellKnownTileServer('mapbox');

const MapScreen = () => {
  const { data: location, isLoading, error, refetch } = useCurrentLocation();
  const cameraRef = useRef<MapboxGL.Camera>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<SearchResult | null>(
    null,
  );

  // Search hook
  const userCoords = location
    ? ([location.coords.longitude, location.coords.latitude] as [
        number,
        number,
      ])
    : undefined;
  const { data: searchResults, isLoading: searchLoading } = useLocationSearch(
    searchQuery,
    userCoords,
  );

  // Center map on user location when location is received
  useEffect(() => {
    if (location && cameraRef.current && !selectedLocation) {
      cameraRef.current.setCamera({
        centerCoordinate: [location.coords.longitude, location.coords.latitude],
        zoomLevel: 15,
        animationDuration: 2000,
      });
    }
  }, [location, selectedLocation]);

  const handleCenterOnUser = () => {
    if (location && cameraRef.current) {
      setSelectedLocation(null);
      cameraRef.current.setCamera({
        centerCoordinate: [location.coords.longitude, location.coords.latitude],
        zoomLevel: 15,
        animationDuration: 1000,
      });
    } else {
      refetch();
    }
  };

  const handleMapPress = (feature: any) => {
    if (feature.geometry && feature.geometry.coordinates) {
      const [lng, lat] = feature.geometry.coordinates;
      Alert.alert(
        'Location Tapped',
        `Coordinates: ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        [{ text: 'OK' }],
      );
    }
  };

  const handleSearchFocus = () => {
    setShowSearchResults(true);
  };

  const handleSearchSubmit = () => {
    Keyboard.dismiss();
    setShowSearchResults(false);
  };

  const handleSelectSearchResult = (result: SearchResult) => {
    setSelectedLocation(result);
    setSearchQuery(result.name);
    setShowSearchResults(false);
    Keyboard.dismiss();

    // Fly to selected location
    if (cameraRef.current) {
      cameraRef.current.setCamera({
        centerCoordinate: result.coordinates,
        zoomLevel: 15,
        animationDuration: 2000,
      });
    }
  };

  const renderSearchResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.searchResultItem}
      onPress={() => handleSelectSearchResult(item)}
    >
      <Text style={styles.searchResultName}>{item.name}</Text>
      <Text style={styles.searchResultAddress}>{item.address}</Text>
    </TouchableOpacity>
  );

  return (
    <TouchableWithoutFeedback
      onPress={() => {
        Keyboard.dismiss();
        setShowSearchResults(false);
      }}
    >
      <View style={styles.container}>
        <MapboxGL.MapView
          style={styles.map}
          zoomEnabled={true}
          styleURL="mapbox://styles/mapbox/streets-v12"
          rotateEnabled={true}
          onPress={handleMapPress}
        >
          <MapboxGL.Camera
            ref={cameraRef}
            zoomLevel={location ? 15 : 10}
            centerCoordinate={
              location
                ? [location.coords.longitude, location.coords.latitude]
                : [-122.4194, 37.7749]
            }
            animationMode="flyTo"
            animationDuration={3000}
          />

          {/* User location marker */}
          {location && (
            <MapboxGL.PointAnnotation
              id="userLocation"
              coordinate={[location.coords.longitude, location.coords.latitude]}
            >
              <View style={styles.userMarker}>
                <View style={styles.userMarkerInner} />
              </View>
            </MapboxGL.PointAnnotation>
          )}

          {/* Selected location marker */}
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
        </MapboxGL.MapView>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <TextInput
            style={styles.searchInput}
            placeholder="Search for places..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onFocus={handleSearchFocus}
            onSubmitEditing={handleSearchSubmit}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              style={styles.clearButton}
              onPress={() => {
                setSearchQuery('');
                setSelectedLocation(null);
                setShowSearchResults(false);
              }}
            >
              <Text style={styles.clearButtonText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Search Results */}
        {showSearchResults && searchResults && searchResults.length > 0 && (
          <View style={styles.searchResults}>
            <FlatList
              data={searchResults}
              renderItem={renderSearchResult}
              keyExtractor={item => item.id}
              style={styles.searchResultsList}
              keyboardShouldPersistTaps="handled"
            />
          </View>
        )}

        {/* Search Loading */}
        {showSearchResults && searchLoading && (
          <View style={styles.searchResults}>
            <Text style={styles.searchLoadingText}>Searching...</Text>
          </View>
        )}

        {/* Map Controls */}
        <View style={styles.controls}>
          <TouchableOpacity
            style={[
              styles.controlButton,
              isLoading && styles.controlButtonLoading,
            ]}
            onPress={handleCenterOnUser}
            disabled={isLoading}
          >
            <Text style={styles.controlButtonText}>
              {isLoading ? '...' : location ? '📍' : '🔄'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Status overlay */}
        {(isLoading || error) && (
          <View style={styles.statusOverlay}>
            {isLoading && (
              <Text style={styles.statusText}>Getting your location...</Text>
            )}
            {error && (
              <View style={styles.errorContainer}>
                <Text style={styles.errorText}>Location Error</Text>
                <TouchableOpacity
                  style={styles.retryButton}
                  onPress={() => refetch}
                >
                  <Text style={styles.retryButtonText}>Retry</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {/* Location info */}
        {(location || selectedLocation) && (
          <View style={styles.locationInfo}>
            {selectedLocation ? (
              <>
                <Text style={styles.locationText}>
                  📍 {selectedLocation.name}
                </Text>
                <Text style={styles.accuracyText}>
                  {selectedLocation.address}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.locationText}>
                  📍 {location!.coords.latitude.toFixed(4)},{' '}
                  {location!.coords.longitude.toFixed(4)}
                </Text>
                <Text style={styles.accuracyText}>
                  Accuracy: {location!.coords.accuracy.toFixed(0)}m
                </Text>
              </>
            )}
          </View>
        )}
      </View>
    </TouchableWithoutFeedback>
  );
};

export default MapScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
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
  searchContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    height: 50,
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    paddingHorizontal: 20,
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  clearButton: {
    position: 'absolute',
    right: 15,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    color: '#666',
  },
  searchResults: {
    position: 'absolute',
    top: 110,
    left: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    maxHeight: 300,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  searchResultsList: {
    maxHeight: 300,
  },
  searchResultItem: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  searchResultName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  searchResultAddress: {
    fontSize: 14,
    color: '#666',
  },
  searchLoadingText: {
    padding: 20,
    textAlign: 'center',
    fontSize: 16,
    color: '#666',
  },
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
  },
  controlButtonLoading: {
    backgroundColor: '#F0F0F0',
  },
  controlButtonText: {
    fontSize: 18,
  },
  statusOverlay: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    borderRadius: 8,
    padding: 15,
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
});
