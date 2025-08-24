import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../utils/queryClient';
import { searchLocations } from '../services/mapboxService';

export const useLocationSearch = (
  query: string,
  userLocation?: [number, number],
) => {
  return useQuery({
    queryKey: queryKeys.geocoding.search(query, userLocation),
    queryFn: () => searchLocations(query, userLocation),
    enabled: query.length >= 2,
    staleTime: 30 * 1000,
  });
};
