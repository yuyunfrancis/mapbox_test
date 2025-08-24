import React from 'react';
import { QueryProvider } from './src/providers/QueryProvider';

import { LocationTest } from './src/components/LocationTest';
import { MapContainer } from './src/components/MapContainer';

const App: React.FC = () => {
  return (
    <QueryProvider>
      <MapContainer />
    </QueryProvider>
  );
};

export default App;
