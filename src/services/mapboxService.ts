import { MapboxGeocodingResponse, SearchResult } from '../types';

const MAPBOX_ACCESS_TOKEN =
  'pk.eyJ1IjoiZnJhbmNpc2JlcmkiLCJhIjoiY21jYmhmenJ3MGU2dTJrb3A1bXA0MzA5eiJ9.Kn0A8SGppNMmCbJxWJ_DDw';

export const searchLocations = async (
  query: string,
  proximity?: [number, number],
): Promise<SearchResult[]> => {
  if (!query || query.length < 2) {
    return [];
  }

  try {
    const proximityParam = proximity
      ? `&proximity=${proximity[0]},${proximity[1]}`
      : '';
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${MAPBOX_ACCESS_TOKEN}&limit=5&types=place,address,poi${proximityParam}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Search failed: ${response.status}`);
    }

    const data: MapboxGeocodingResponse = await response.json();

    return data.features.map(feature => ({
      id: feature.id,
      name: feature.place_name,
      address: feature.place_name,
      coordinates: feature.center as [number, number],
      type: feature.place_type[0] as 'place' | 'address' | 'poi',
      relevance: feature.relevance,
    }));
  } catch (error) {
    console.error('Search error:', error);
    throw new Error('Failed to search locations');
  }
};
