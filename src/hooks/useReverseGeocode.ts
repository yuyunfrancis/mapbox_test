import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '../utils/queryClient';
import { reverseGeocode } from '../services/reverseGeocodingService';

export const useReverseGeocode = (coordinates?: [number, number]) => {
  return useQuery({
    queryKey: queryKeys.geocoding.reverse(coordinates || [0, 0]),
    queryFn: () => reverseGeocode(coordinates!),
    enabled: !!coordinates,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};
