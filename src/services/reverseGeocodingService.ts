import { MapboxGeocodingResponse } from '../types';

const MAPBOX_ACCESS_TOKEN =
  'pk.eyJ1IjoiZnJhbmNpc2JlcmkiLCJhIjoiY21jYmhmenJ3MGU2dTJrb3A1bXA0MzA5eiJ9.Kn0A8SGppNMmCbJxWJ_DDw';

export interface LocationDetails {
  id: string;
  name: string;
  address: string;
  coordinates: [number, number];
  properties: {
    category?: string;
    address?: string;
    street?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
  };
}

export const reverseGeocode = async (
  coordinates: [number, number],
): Promise<LocationDetails | null> => {
  try {
    const [lng, lat] = coordinates;
    const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${MAPBOX_ACCESS_TOKEN}&types=address,poi,place&limit=1`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Reverse geocoding failed: ${response.status}`);
    }

    const data: MapboxGeocodingResponse = await response.json();

    if (data.features.length === 0) {
      return null;
    }

    const feature = data.features[0];

    const getContextValue = (id: string) => {
      return feature.context?.find(ctx => ctx.id.includes(id))?.text;
    };

    return {
      id: feature.id,
      name: feature.properties?.name,
      address: feature.place_name,
      coordinates: feature.center as [number, number],
      properties: {
        category: feature.properties?.category,
        address: feature.properties?.address,
        street: getContextValue('address'),
        city: getContextValue('place'),
        state: getContextValue('region'),
        country: getContextValue('country'),
        postalCode: getContextValue('postcode'),
      },
    };
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    throw new Error('Failed to get location details');
  }
};
