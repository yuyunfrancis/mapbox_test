// src/services/placesService.ts
import { Place, PlaceFilters } from '../types';

const MAPBOX_ACCESS_TOKEN =
  'pk.eyJ1IjoiZnJhbmNpc2JlcmkiLCJhIjoiY21jYmhmenJ3MGU2dTJrb3A1bXA0MzA5eiJ9.Kn0A8SGppNMmCbJxWJ_DDw';

export const searchNearbyPlaces = async (
  coordinates: [number, number],
  filters: PlaceFilters = {},
): Promise<Place[]> => {
  try {
    const [lng, lat] = coordinates;
    const { category, radius = 1000, limit = 10 } = filters;

    console.log('🔍 Searching places:', { coordinates, filters });

    // For now, let's search for all POIs and filter afterwards
    const url =
      `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?` +
      `access_token=${MAPBOX_ACCESS_TOKEN}&` +
      `types=poi&` +
      `proximity=${lng},${lat}&` +
      `limit=${Math.min(limit, 10)}`;

    console.log('🌐 API URL:', url);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Places search failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('📍 Raw API response:', data);

    if (!data.features || data.features.length === 0) {
      console.log('⚠️ No places found in API response');
      return [];
    }

    const places = data.features.map((feature: any) => {
      console.log('🏪 Processing feature:', feature);

      return {
        place_id: feature.id,
        name: feature.text,
        formatted_address: feature.place_name,
        geometry: {
          location: {
            lat: feature.center[1],
            lng: feature.center[0],
          },
        },
        types: feature.place_type || [],
        vicinity:
          feature.properties?.address ||
          feature.context?.[0]?.text ||
          feature.place_name,
        icon: getIconForCategory(
          feature.properties?.category || feature.place_type?.[0] || 'poi',
        ),
        rating: feature.properties?.rating
          ? parseFloat(feature.properties.rating)
          : undefined,
        business_status: 'OPERATIONAL',
      };
    });

    console.log('✅ Processed places:', places.length, places);

    // Filter by category if specified
    if (category) {
      const filtered: Place[] = places.filter((place: Place) =>
        place.types.some(
          (type: string) =>
            type.toLowerCase().includes(category.toLowerCase()) ||
            place.name
              .toLowerCase()
              .includes(getCategoryKeywords(category).join('|')),
        ),
      );
      console.log(
        `🎯 Filtered places for "${category}":`,
        filtered.length,
        filtered,
      );
      return filtered;
    }

    return places;
  } catch (error) {
    console.error('❌ Places search error:', error);
    throw new Error('Failed to search nearby places');
  }
};

// Helper function to get search keywords for categories
const getCategoryKeywords = (category: string): string[] => {
  const keywordMap: { [key: string]: string[] } = {
    restaurant: [
      'restaurant',
      'food',
      'dining',
      'cafe',
      'pizza',
      'burger',
      'coffee',
    ],
    gas_station: ['gas', 'fuel', 'petrol', 'station', 'shell', 'exxon', 'bp'],
    hospital: ['hospital', 'medical', 'clinic', 'health', 'doctor', 'pharmacy'],
    shopping: ['shop', 'store', 'mall', 'retail', 'market'],
    hotel: ['hotel', 'motel', 'inn', 'lodge', 'accommodation'],
    entertainment: ['cinema', 'theater', 'park', 'museum', 'entertainment'],
    bank: ['bank', 'atm', 'financial', 'credit'],
    grocery: ['grocery', 'supermarket', 'market', 'food store'],
    coffee: ['coffee', 'cafe', 'starbucks', 'espresso'],
    bar: ['bar', 'pub', 'brewery', 'nightlife', 'drinks'],
  };

  return keywordMap[category.toLowerCase()] || [category];
};

export const searchPlacesByCategory = async (
  coordinates: [number, number],
  category: string,
  radius: number = 1000,
): Promise<Place[]> => {
  const filters: PlaceFilters = {
    category: category as any,
    radius,
    limit: 15,
  };

  return searchNearbyPlaces(coordinates, filters);
};

// Helper function to get appropriate icon for place type
const getIconForCategory = (category: string): string => {
  const iconMap: { [key: string]: string } = {
    restaurant: '🍽️',
    food: '🍕',
    cafe: '☕',
    coffee: '☕',
    fuel: '⛽',
    gas_station: '⛽',
    gas: '⛽',
    hospital: '🏥',
    medical: '🏥',
    pharmacy: '💊',
    shopping: '🛍️',
    retail: '🛍️',
    store: '🛍️',
    accommodation: '🏨',
    hotel: '🏨',
    entertainment: '🎬',
    cinema: '🎬',
    park: '🌳',
    museum: '🏛️',
    bank: '🏦',
    atm: '🏧',
    grocery: '🛒',
    supermarket: '🛒',
    bar: '🍻',
    pub: '🍻',
    nightlife: '🍻',
    poi: '📍',
  };

  const key = category.toLowerCase();
  return iconMap[key] || '📍';
};

// Get popular categories for filtering
export const getPopularCategories = () => [
  { id: 'restaurant', name: 'Restaurants', icon: '🍽️' },
  { id: 'gas_station', name: 'Gas Stations', icon: '⛽' },
  { id: 'hospital', name: 'Medical', icon: '🏥' },
  { id: 'shopping', name: 'Shopping', icon: '🛍️' },
  { id: 'hotel', name: 'Hotels', icon: '🏨' },
  { id: 'entertainment', name: 'Entertainment', icon: '🎬' },
  { id: 'bank', name: 'Banks', icon: '🏦' },
  { id: 'grocery', name: 'Grocery', icon: '🛒' },
  { id: 'coffee', name: 'Coffee', icon: '☕' },
  { id: 'bar', name: 'Bars', icon: '🍻' },
];
