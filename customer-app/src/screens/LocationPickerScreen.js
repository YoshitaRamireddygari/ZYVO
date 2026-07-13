import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Platform, TextInput } from 'react-native';
import * as Location from 'expo-location';
import { LocationContext } from '../context/LocationContext';

// Only require react-native-maps if on native mobile. It crashes the web bundler otherwise.
let MapView = null;
if (Platform.OS !== 'web') {
  MapView = require('react-native-maps').default;
}

const LocationPickerScreen = ({ navigation }) => {
  const { selectedLocation, setSelectedLocation, setSelectedLocationName } = useContext(LocationContext);
  const [mapRegion, setMapRegion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [address, setAddress] = useState('Locating...');

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setAddress('Permission Denied');
        setLoading(false);
        return;
      }

      // Start with previously selected location or get current
      let loc = selectedLocation;
      if (!loc) {
        try {
          const position = await Promise.race([
            Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
          ]);
          loc = position.coords;
        } catch (e) {
          loc = { latitude: 40.758896, longitude: -73.985130 }; // Fallback NYC
        }
      }

      setMapRegion({
        latitude: loc.latitude,
        longitude: loc.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
      reverseGeocode(loc.latitude, loc.longitude);
      setLoading(false);
    })();
  }, []);

  const reverseGeocode = async (latitude, longitude) => {
    try {
      setAddress('Loading address...');
      const geocode = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (geocode && geocode.length > 0) {
        const addr = geocode[0];
        const name = addr.street || addr.district || addr.name || addr.city || 'Unknown Location';
        const city = addr.city || addr.region || '';
        setAddress(city ? `${name}, ${city}` : name);
      } else {
        setAddress('Location found');
      }
    } catch (e) {
      setAddress('Coordinates: ' + latitude.toFixed(4) + ', ' + longitude.toFixed(4));
    }
  };

  const onRegionChangeComplete = (region) => {
    setMapRegion(region);
    reverseGeocode(region.latitude, region.longitude);
  };

  const confirmLocation = () => {
    if (mapRegion) {
      setSelectedLocation({
        latitude: mapRegion.latitude,
        longitude: mapRegion.longitude
      });
      setSelectedLocationName(address);
      navigation.goBack();
    }
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#0077b6" />
        <Text style={{marginTop: 10}}>Finding your location...</Text>
      </View>
    );
  }

  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Set Delivery Location (Web)</Text>
        </View>
        <View style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
          <Text style={{ fontSize: 18, marginBottom: 20, textAlign: 'center', color: '#333' }}>
            Interactive Maps are only available on the Mobile App (iOS/Android). 
          </Text>
          <Text style={{ fontSize: 16, marginBottom: 10, color: '#666' }}>
            For this web demo, type your city to teleport there!
          </Text>
          <TextInput 
            style={{ borderWidth: 1, borderColor: '#ccc', padding: 15, borderRadius: 8, fontSize: 16, marginBottom: 20 }}
            placeholder="E.g., Hyderabad, India"
            value={address}
            onChangeText={setAddress}
          />
          <TouchableOpacity 
            style={styles.confirmBtn} 
            onPress={async () => {
              try {
                const geocode = await Location.geocodeAsync(address);
                if (geocode && geocode.length > 0) {
                    setSelectedLocation({
                        latitude: geocode[0].latitude,
                        longitude: geocode[0].longitude
                    });
                } else {
                    // Fallback to random if geocoding fails on web
                    setSelectedLocation({
                        latitude: 17.3850 + (Math.random() * 0.1),
                        longitude: 78.4867 + (Math.random() * 0.1)
                    });
                }
              } catch (e) {
                 // Fallback on error
                 setSelectedLocation({ latitude: 17.3850, longitude: 78.4867 });
              }
              setSelectedLocationName(address);
              navigation.goBack();
            }}
          >
            <Text style={styles.confirmBtnText}>Confirm Location</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Select Delivery Location</Text>
      </View>
      
      <View style={styles.mapContainer}>
        {MapView && (
            <MapView
            style={styles.map}
            initialRegion={mapRegion}
            onRegionChangeComplete={onRegionChangeComplete}
            showsUserLocation={true}
            />
        )}
        <View style={styles.markerFixed}>
          <Text style={{fontSize: 40}}>📍</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.addressTitle}>Deliver To:</Text>
        <Text style={styles.addressText}>{address}</Text>
        <TouchableOpacity style={styles.confirmBtn} onPress={confirmLocation}>
          <Text style={styles.confirmBtnText}>Confirm Location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 50, backgroundColor: '#fff', zIndex: 1, borderBottomWidth: 1, borderBottomColor: '#eee' },
  backBtn: { paddingRight: 15 },
  backText: { fontSize: 24, color: '#03045e' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#03045e' },
  mapContainer: { flex: 1 },
  map: { ...StyleSheet.absoluteFillObject },
  markerFixed: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    marginLeft: -20,
    marginTop: -40, // offset to point exactly to center
    alignItems: 'center',
    justifyContent: 'center'
  },
  footer: { padding: 20, backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 10 },
  addressTitle: { fontSize: 14, color: '#666', marginBottom: 5 },
  addressText: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 20 },
  confirmBtn: { backgroundColor: '#0077b6', padding: 15, borderRadius: 10, alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default LocationPickerScreen;
