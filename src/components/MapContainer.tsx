// src/components/MapContainer.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import MapboxGL from '@rnmapbox/maps';
import { useCurrentLocation } from '../hooks/useCurrentLocation';
import { useReverseGeocode } from '../hooks/useReverseGeocode';
import { useNearbyPlaces } from '../hooks/usePlaces';
import { SearchBar } from './SearchBar';
import { MapMarkers } from './MapMarkers';
import { LocationDetailsModal } from './LocationDetailsModal';
import { MapControls } from './MapControls';
import { StatusOverlay } from './StatusOverlay';
import { LocationInfo } from './LocationInfo';
import { CategoryFilter } from './CategoryFilter';
import { PlacesList } from './PlacesList';
import { SearchResult, Place } from '../types';

const MAPBOX_ACCESS_TOKEN =
  'pk.eyJ1IjoiZnJhbmNpc2JlcmkiLCJhIjoiY21jYmhmenJ3MGU2dTJrb3A1bXA0MzA5eiJ9.Kn0A8SGppNMmCbJxWJ_DDw';

export const MapContainer = () => {
  const { data: location, isLoading, error, refetch } = useCurrentLocation();
  const cameraRef = useRef<MapboxGL.Camera>(null);

  MapboxGL.setAccessToken(MAPBOX_ACCESS_TOKEN);

  // State management
  const [selectedLocation, setSelectedLocation] = useState<SearchResult | null>(
    null,
  );
  const [tappedCoordinates, setTappedCoordinates] = useState<
    [number, number] | null
  >(null);
  const [showLocationModal, setShowLocationModal] = useState(false);

  // Business discovery state
  const [showPlaces, setShowPlaces] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showPlacesList, setShowPlacesList] = useState(false);

  // Get coordinates for places search
  const searchCoordinates =
    selectedLocation?.coordinates ||
    (location
      ? ([location.coords.longitude, location.coords.latitude] as [
          number,
          number,
        ])
      : undefined);

  // Hooks for data fetching
  const {
    data: locationDetails,
    isLoading: reverseGeoLoading,
    error: reverseGeoError,
  } = useReverseGeocode(tappedCoordinates || undefined);

  const {
    data: places = [],
    isLoading: placesLoading,
    error: placesError,
  } = useNearbyPlaces(searchCoordinates, {
    category: selectedCategory || undefined,
    radius: 2000,
    limit: 20,
  });

  // Auto-center on user location
  useEffect(() => {
    if (location && cameraRef.current && !selectedLocation) {
      cameraRef.current.setCamera({
        centerCoordinate: [location.coords.longitude, location.coords.latitude],
        zoomLevel: 15,
        animationDuration: 2000,
      });
    }
  }, [location, selectedLocation]);

  // Show modal when location details are ready
  useEffect(() => {
    if (tappedCoordinates && (locationDetails || reverseGeoError)) {
      setShowLocationModal(true);
    }
  }, [locationDetails, reverseGeoError, tappedCoordinates]);

  // Auto-show places list when places are loaded
  useEffect(() => {
    console.log('📊 Places effect:', {
      showPlaces,
      placesCount: places.length,
      selectedCategory,
    });
    if (showPlaces && places.length > 0) {
      setShowPlacesList(true);
    }
  }, [showPlaces, places, selectedCategory]);

  // Handlers
  const handleCenterOnUser = () => {
    if (location && cameraRef.current) {
      setSelectedLocation(null);
      setTappedCoordinates(null);
      cameraRef.current.setCamera({
        centerCoordinate: [location.coords.longitude, location.coords.latitude],
        zoomLevel: 15,
        animationDuration: 1000,
      });
    } else {
      refetch();
    }
  };

  const handleTogglePlaces = () => {
    const newShowPlaces = !showPlaces;
    console.log('🔄 Toggling places:', {
      from: showPlaces,
      to: newShowPlaces,
      coordinates: searchCoordinates,
    });
    setShowPlaces(newShowPlaces);
    if (newShowPlaces) {
      setShowPlacesList(true);
    } else {
      setShowPlacesList(false);
      setSelectedCategory(null);
    }
  };

  const handleMapPress = (feature: any) => {
    if (feature.geometry?.coordinates) {
      const coordinates = feature.geometry.coordinates as [number, number];
      setTappedCoordinates(coordinates);
      setSelectedLocation(null);
    }
  };

  const handleSelectSearchResult = (result: SearchResult) => {
    setSelectedLocation(result);
    setTappedCoordinates(null);

    if (cameraRef.current) {
      cameraRef.current.setCamera({
        centerCoordinate: result.coordinates,
        zoomLevel: 15,
        animationDuration: 2000,
      });
    }
  };

  const handleSelectPlace = (place: Place) => {
    // Fly to the selected place
    if (cameraRef.current) {
      cameraRef.current.setCamera({
        centerCoordinate: [
          place.geometry.location.lng,
          place.geometry.location.lat,
        ],
        zoomLevel: 17,
        animationDuration: 1500,
      });
    }

    // Close the places list to see the map
    setShowPlacesList(false);
  };

  const handlePlacePress = (place: Place) => {
    handleSelectPlace(place);
  };

  const handleCloseModal = () => {
    setShowLocationModal(false);
  };

  const handleShowModal = () => {
    setShowLocationModal(true);
  };

  const handleClosePlacesList = () => {
    setShowPlacesList(false);
  };

  // Get user coordinates for search proximity
  const userCoords = location
    ? ([location.coords.longitude, location.coords.latitude] as [
        number,
        number,
      ])
    : undefined;

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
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

          <MapMarkers
            userLocation={location || undefined}
            selectedLocation={selectedLocation || undefined}
            tappedLocation={tappedCoordinates || undefined}
            places={showPlaces ? places : []}
            onPlacePress={handlePlacePress}
          />
        </MapboxGL.MapView>

        <SearchBar
          userLocation={userCoords}
          onSelectLocation={handleSelectSearchResult}
        />

        <CategoryFilter
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          isVisible={showPlaces}
        />

        <MapControls
          isLoading={isLoading}
          hasLocation={!!location}
          showingPlaces={showPlaces}
          onCenterOnUser={handleCenterOnUser}
          onTogglePlaces={handleTogglePlaces}
        />

        <StatusOverlay isLoading={isLoading} error={error} onRetry={refetch} />

        <LocationInfo
          userLocation={location || undefined}
          selectedLocation={selectedLocation || undefined}
          tappedCoordinates={tappedCoordinates || undefined}
          onShowDetails={handleShowModal}
        />

        <PlacesList
          places={places}
          isLoading={placesLoading}
          error={placesError}
          isVisible={showPlacesList}
          onSelectPlace={handleSelectPlace}
          onClose={handleClosePlacesList}
        />

        <LocationDetailsModal
          visible={showLocationModal}
          locationDetails={locationDetails || null}
          isLoading={reverseGeoLoading}
          error={reverseGeoError}
          onClose={handleCloseModal}
        />
      </View>
    </TouchableWithoutFeedback>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
});
