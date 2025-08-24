import React from 'react';

import {
  QueryClient,
  QueryClientProvider,
  focusManager,
  onlineManager,
} from '@tanstack/react-query';

import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { AppState, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { queryClient, asyncStoragePersister } from '../utils/queryClient';

interface QueryProviderProps {
  children: React.ReactNode;
}

export const QueryProvider: React.FC<QueryProviderProps> = ({ children }) => {
  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', status => {
      if (Platform.OS !== 'web') {
        focusManager.setFocused(status === 'active');
      }
    });
    return () => subscription.remove();
  }, []);

  React.useEffect(() => {
    return NetInfo.addEventListener(state => {
      onlineManager.setOnline(
        state.isConnected !== null &&
          state.isConnected &&
          Boolean(state.isInternetReachable),
      );
    });
  }, []);

  if (__DEV__) {
    return (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );
  }

  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister: asyncStoragePersister,
        dehydrateOptions: {
          shouldDehydrateQuery: query => {
            const queryKey = query.queryKey[0];
            return [
              'location',
              'geocoding',
              'places',
              'searchHistory',
            ].includes(queryKey as string);
          },
        },
      }}
    >
      {children}
    </PersistQueryClientProvider>
  );
};

// Hooks to access query client in components
export const useQueryClient = () => {
  return queryClient;
};

// Focus Manager Hook
export const useFocusManager = () => {
  return focusManager;
};

// Network status hook
export const useOnlineManager = () => {
  return onlineManager.isOnline();
};
