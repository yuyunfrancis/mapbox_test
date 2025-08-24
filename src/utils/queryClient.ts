import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient } from '@tanstack/react-query';

const FIVE_MINUTES_MS = 1000 * 60 * 5; // 5 minutes

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: FIVE_MINUTES_MS,
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
      refetchInterval: FIVE_MINUTES_MS,
      refetchIntervalInBackground: false,
    },
    mutations: {
      retry: 1,
      retryDelay: 2000,
    },
  },
});

// Persister for offline functionality
export const asyncStoragePersister = createAsyncStoragePersister({
  storage: AsyncStorage,
  throttleTime: 1000, // 1 second throttle time
  // persist on certain query types
  serialize: data => {
    return JSON.stringify(data);
  },
  deserialize: data => {
    return JSON.parse(data);
  },
});

// Query keys factory for consistent key management

export const queryKeys = {
  // Location related queries
  location: {
    all: ['location'] as const,
    permissions: () => [...queryKeys.location.all, 'permissions'] as const,
    current: () => [...queryKeys.location.all, 'current'] as const,
    history: () => [...queryKeys.location.all, 'history'] as const,
    tracking: (enabled: boolean) =>
      [...queryKeys.location.all, 'tracking', enabled] as const,
  },

  // Geocoding related queries
  geocoding: {
    all: ['geocoding'] as const,
    reverse: (coordinates: [number, number]) =>
      [...queryKeys.geocoding.all, 'reverse', coordinates] as const,
    forward: (query: string) =>
      [...queryKeys.geocoding.all, 'forward', query] as const,
    search: (query: string, coordinates?: [number, number]) =>
      [...queryKeys.geocoding.all, 'search', query, coordinates] as const,
  },

  // Places related queries
  places: {
    all: ['places'] as const,
    nearby: (coordinates: [number, number], filters?: PlaceFilters) =>
      [...queryKeys.places.all, 'nearby', coordinates, filters] as const,
    details: (placeId: string) =>
      [...queryKeys.places.all, 'details', placeId] as const,
    categories: () => [...queryKeys.places.all, 'categories'] as const,
    search: (
      query: string,
      coordinates?: [number, number],
      category?: string,
    ) =>
      [
        ...queryKeys.places.all,
        'search',
        query,
        coordinates,
        category,
      ] as const,
  },

  // User related queries
  user: {
    all: ['user'] as const,
    preferences: () => [...queryKeys.user.all, 'preferences'] as const,
    searchHistory: () => [...queryKeys.user.all, 'searchHistory'] as const,
    favoritePlaces: () => [...queryKeys.user.all, 'favoritePlaces'] as const,
  },
};

// types for query keys
export type LocationQueryKey =
  | ReturnType<typeof queryKeys.location.permissions>
  | ReturnType<typeof queryKeys.location.current>
  | ReturnType<typeof queryKeys.location.history>
  | ReturnType<typeof queryKeys.location.tracking>;

export type GeocodingQueryKey =
  | ReturnType<typeof queryKeys.geocoding.reverse>
  | ReturnType<typeof queryKeys.geocoding.forward>
  | ReturnType<typeof queryKeys.geocoding.search>;

export type PlacesQueryKey =
  | ReturnType<typeof queryKeys.places.nearby>
  | ReturnType<typeof queryKeys.places.details>
  | ReturnType<typeof queryKeys.places.categories>
  | ReturnType<typeof queryKeys.places.search>;

export type UserQueryKey =
  | ReturnType<typeof queryKeys.user.preferences>
  | ReturnType<typeof queryKeys.user.searchHistory>
  | ReturnType<typeof queryKeys.user.favoritePlaces>;

// place filter interface
interface PlaceFilters {
  category?: string;
  radius?: number;
  openNow?: boolean;
  minRating?: number;
  priceLevel?: number;
  limit?: number;
}

// custom erro class for API errors
export class ApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public code?: string, // changed from number to string
    public details?: any,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

// Error handling helper
export const handleQueryError = (error: unknown): ApiError => {
  if (error instanceof ApiError) {
    return error;
  }

  if (error instanceof Error) {
    return new ApiError(error.message);
  }

  if (typeof error === 'string') {
    return new ApiError(error);
  }

  return new ApiError('An unknown error occurred');
};

// Network status helper
export const isNetworkError = (error: unknown): boolean => {
  if (error instanceof ApiError) {
    return error.code === 'NETWORK_ERROR' || error.status === 0;
  }
  if (error instanceof Error) {
    return (
      error.message.toLowerCase().includes('network') ||
      error.message.toLowerCase().includes('fetch') ||
      error.message.toLowerCase().includes('connection')
    );
  }
  return false;
};

// query invalidations
export const invalidLocationQueries = () => {
  queryClient.invalidateQueries({ queryKey: queryKeys.location.all });
};

export const invalidGeocodingQueries = () => {
  queryClient.invalidateQueries({ queryKey: queryKeys.geocoding.all });
};

export const invalidPlacesQueries = () => {
  queryClient.invalidateQueries({ queryKey: queryKeys.places.all });
};

export const invalidUserQueries = () => {
  queryClient.invalidateQueries({ queryKey: queryKeys.user.all });
};

// prefetch commonly used data
export const prefetchEssentialData = async (
  userLocation?: [number, number],
) => {
  if (userLocation) {
    await queryClient.prefetchQuery({
      queryKey: queryKeys.places.nearby(userLocation),
      queryFn: () => {
        return Promise.resolve([]); // to be replaced with actual fetch logic
      },
    });

    // prefetch reverse geocoding data
    await queryClient.prefetchQuery({
      queryKey: queryKeys.geocoding.reverse(userLocation),
      queryFn: () => {
        return Promise.resolve(null); // to be replaced with actual fetch logic
      },
    });
  }
};

// clear sensitive data
export const clearSensitiveData = () => {
  queryClient.removeQueries({ queryKey: queryKeys.user.all });
  queryClient.removeQueries({ queryKey: queryKeys.location.history() });
};

// Development helpers (only in development mode)
export const queryClientDevTools = __DEV__
  ? {
      // Log all query states (useful for debugging)
      logAllQueries: () => {
        const cache = queryClient.getQueryCache();
        const queries = cache.getAll();
        console.log(
          '📊 React Query Cache:',
          queries.map(q => ({
            key: q.queryKey,
            state: q.state.status,
            data: q.state.data ? 'Has data' : 'No data',
            error: q.state.error?.message,
          })),
        );
      },

      // Clear all cache (useful for testing)
      clearAllCache: () => {
        queryClient.clear();
        console.log('🗑️ Query cache cleared');
      },

      // Reset to fresh state
      resetQueryClient: () => {
        queryClient.resetQueries();
        console.log('🔄 Query client reset');
      },
    }
  : {};
