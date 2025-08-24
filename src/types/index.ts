// src/types/index.ts

// ============================================================================
// LOCATION TYPES
// ============================================================================

export interface Coordinates {
  longitude: number;
  latitude: number;
}

export interface LocationPosition {
  coords: {
    latitude: number;
    longitude: number;
    altitude: number | null;
    accuracy: number;
    altitudeAccuracy: number | null;
    heading: number | null;
    speed: number | null;
  };
  timestamp: number;
}

export enum LocationPermissionStatus {
  DENIED = 'denied',
  GRANTED = 'granted',
  WHEN_IN_USE = 'whenInUse',
  ALWAYS = 'always',
  RESTRICTED = 'restricted', // iOS only
  NEVER_ASK_AGAIN = 'never_ask_again', // Android only
  UNKNOWN = 'unknown',
}

export enum LocationAccuracy {
  HIGH = 'high',
  BALANCED = 'balanced',
  LOW = 'low',
  PASSIVE = 'passive',
}

export interface LocationPermissionState {
  status: LocationPermissionStatus;
  canAskAgain: boolean;
  isGranted: boolean;
}

export interface LocationTrackingOptions {
  accuracy: LocationAccuracy;
  updateInterval: number;
  fastestInterval: number;
  distanceFilter: number;
  enableBackgroundMode: boolean;
}

// ============================================================================
// MAPBOX TYPES
// ============================================================================

export interface MapboxFeature {
  id: string;
  type: 'Feature';
  geometry: {
    type: 'Point';
    coordinates: [number, number];
  };
  properties: {
    [key: string]: any;
  };
  place_name: string;
  place_type: string[];
  relevance: number;
  address?: string;
  center: [number, number];
  context?: Array<{
    id: string;
    text: string;
    short_code?: string;
  }>;
}

export interface MapboxGeocodingResponse {
  type: 'FeatureCollection';
  query: string[] | string;
  features: MapboxFeature[];
  attribution: string;
}

export interface MapboxSearchResponse extends MapboxGeocodingResponse {
  query: string[];
  features: MapboxFeature[];
}

// ============================================================================
// PLACES TYPES
// ============================================================================

export enum PlaceCategory {
  RESTAURANT = 'restaurant',
  GAS_STATION = 'gas_station',
  HOSPITAL = 'hospital',
  PHARMACY = 'pharmacy',
  SHOPPING = 'shopping_mall',
  BANK = 'bank',
  ATM = 'atm',
  HOTEL = 'lodging',
  TOURIST_ATTRACTION = 'tourist_attraction',
  ENTERTAINMENT = 'amusement_park',
  GROCERY = 'grocery_or_supermarket',
  CAFE = 'cafe',
  BAR = 'bar',
  GYM = 'gym',
  BEAUTY_SALON = 'beauty_salon',
  SCHOOL = 'school',
  UNIVERSITY = 'university',
  CHURCH = 'church',
  MOSQUE = 'mosque',
  SYNAGOGUE = 'synagogue',
}

export interface PlacePhoto {
  height: number;
  width: number;
  photo_reference: string;
  html_attributions: string[];
}

export interface PlaceReview {
  author_name: string;
  author_url?: string;
  language: string;
  profile_photo_url?: string;
  rating: number;
  relative_time_description: string;
  text: string;
  time: number;
}

export interface PlaceOpeningHours {
  open_now: boolean;
  periods?: Array<{
    close?: {
      day: number;
      time: string;
    };
    open: {
      day: number;
      time: string;
    };
  }>;
  weekday_text?: string[];
}

export interface PlaceGeometry {
  location: {
    lat: number;
    lng: number;
  };
  viewport?: {
    northeast: {
      lat: number;
      lng: number;
    };
    southwest: {
      lat: number;
      lng: number;
    };
  };
}

export interface Place {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: PlaceGeometry;
  types: string[];
  business_status?: 'OPERATIONAL' | 'CLOSED_TEMPORARILY' | 'CLOSED_PERMANENTLY';
  rating?: number;
  user_ratings_total?: number;
  price_level?: number; // 0-4 scale
  photos?: PlacePhoto[];
  opening_hours?: PlaceOpeningHours;
  vicinity?: string;
  icon?: string;
  icon_background_color?: string;
  icon_mask_base_uri?: string;
}

export interface PlaceDetails extends Place {
  formatted_phone_number?: string;
  international_phone_number?: string;
  website?: string;
  url?: string;
  utc_offset?: number;
  reviews?: PlaceReview[];
  editorial_summary?: {
    language: string;
    overview: string;
  };
}

export interface PlaceFilters {
  category?: string; // Using string for flexibility with Mapbox API
  radius?: number; // in meters
  minRating?: number; // 1-5 scale
  maxRating?: number; // 1-5 scale
  priceLevel?: number; // 0-4 scale
  openNow?: boolean;
  limit?: number;
  keyword?: string;
}

export interface NearbyPlacesRequest {
  location: [number, number];
  filters: PlaceFilters;
}

// ============================================================================
// SEARCH TYPES
// ============================================================================

export interface SearchResult {
  id: string;
  name: string;
  address: string;
  coordinates: [number, number];
  type: 'place' | 'address' | 'poi';
  category?: string; // Using string for flexibility
  distance?: number; // in meters from search location
  relevance?: number; // 0-1 scale
}

export interface SearchSuggestion {
  id: string;
  text: string;
  type: 'recent' | 'autocomplete' | 'popular';
  coordinates?: [number, number];
}

export interface SearchHistoryItem {
  id: string;
  query: string;
  result: SearchResult;
  timestamp: number;
  coordinates: [number, number]; // where the search was made
}

// ============================================================================
// UI TYPES
// ============================================================================

export interface MapRef {
  flyTo: (
    coordinates: [number, number],
    zoom?: number,
    duration?: number,
  ) => void;
  setCenter: (coordinates: [number, number]) => void;
  getCenter: () => [number, number];
  getZoom: () => number;
  setZoom: (zoom: number) => void;
}

export interface MarkerData {
  id: string;
  coordinates: [number, number];
  title: string;
  subtitle?: string;
  type: 'user' | 'search' | 'place';
  place?: Place;
}

// ============================================================================
// API TYPES
// ============================================================================

export interface APIResponse<T> {
  data: T;
  status: number;
  message?: string;
  error?: string;
}

export interface GeocodeOptions {
  types?: string[];
  country?: string[];
  language?: string;
  limit?: number;
}

export interface ReverseGeocodeOptions {
  types?: string[];
  language?: string;
}

// ============================================================================
// ERROR TYPES
// ============================================================================

export enum ErrorType {
  NETWORK = 'network',
  PERMISSION = 'permission',
  LOCATION = 'location',
  API = 'api',
  VALIDATION = 'validation',
  UNKNOWN = 'unknown',
}

export interface AppError {
  type: ErrorType;
  message: string;
  code?: string;
  details?: any;
  timestamp: number;
}

export interface LocationError extends AppError {
  type: ErrorType.LOCATION;
  code: 'PERMISSION_DENIED' | 'POSITION_UNAVAILABLE' | 'TIMEOUT' | 'UNKNOWN';
}

export interface APIError extends AppError {
  type: ErrorType.API;
  statusCode?: number;
  endpoint?: string;
}
