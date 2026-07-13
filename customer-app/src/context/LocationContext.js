import React, { createContext, useState } from 'react';

export const LocationContext = createContext();

export const LocationProvider = ({ children }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [selectedLocationName, setSelectedLocationName] = useState('Locating...');

  return (
    <LocationContext.Provider value={{
      selectedLocation,
      setSelectedLocation,
      selectedLocationName,
      setSelectedLocationName
    }}>
      {children}
    </LocationContext.Provider>
  );
};
