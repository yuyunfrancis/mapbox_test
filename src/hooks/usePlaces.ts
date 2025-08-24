import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../utils/queryClient';

import { PlaceFilters } from '../types';
import {
  searchNearbyPlaces,
  searchPlacesByCategory,
} from '../services/placesServices';

export const useNearbyPlaces = (
  coordinates?: [number, number],
  filters: PlaceFilters = {},
) => {
  return useQuery({
    queryKey: queryKeys.places.nearby(coordinates || [0, 0], filters),
    queryFn: () => searchNearbyPlaces(coordinates!, filters),
    enabled: !!coordinates,
    staleTime: 5 * 60 * 1000,
  });
};

export const usePlacesByCategory = (
  coordinates?: [number, number],
  category?: string,
  radius: number = 1000,
) => {
  return useQuery({
    queryKey: queryKeys.places.search(category || '', coordinates, category),
    queryFn: () => searchPlacesByCategory(coordinates!, category!, radius),
    enabled: !!coordinates && !!category,
    staleTime: 5 * 60 * 1000,
  });
};
