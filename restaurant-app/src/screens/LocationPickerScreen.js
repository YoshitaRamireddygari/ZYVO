import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, TextInput } from 'react-native';
import * as Location from 'expo-location';

// Only require react-native-maps if on native mobile. It crashes the web bundler otherwise.
let MapView = null;
if (Platform.OS !== 'web') {
  MapView = require('react-native-maps').default;
}

const LocationPickerScreen = ({ navigation, route }) => {
  const { currentLat, currentLng } = route.params || {};
  const [mapRegion, setMapRegion] = useState(null);
  const [address, setAddress] = useState('');

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
         // Fallback to NYC
         setMapRegion({
            latitude: 40.758896,
            longitude: -73.985130,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
         });
         return;
      }
      
      if (currentLat && currentLng) {
          setMapRegion({
              latitude: currentLat,
              longitude: currentLng,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
          });
      } else {
          let loc = await Location.getCurrentPositionAsync({});
          setMapRegion({
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          });
      }
    })();
  }, [currentLat, currentLng]);

  const onRegionChangeComplete = async (region) => {
    setMapRegion(region);
  };

  const handleConfirm = () => {
    if (mapRegion) {
        // Pass coordinates back to Dashboard
        navigation.navigate('Dashboard', { 
            pickedLocation: { latitude: mapRegion.latitude, longitude: mapRegion.longitude } 
        });
    }
  };

  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Set Restaurant Location</Text>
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
                    navigation.navigate('Dashboard', { 
                        pickedLocation: { latitude: geocode[0].latitude, longitude: geocode[0].longitude } 
                    });
                } else {
                    navigation.navigate('Dashboard', { 
                        pickedLocation: { latitude: 17.3850 + (Math.random() * 0.1), longitude: 78.4867 + (Math.random() * 0.1) } 
                    });
                }
              } catch (e) {
                 navigation.navigate('Dashboard', { pickedLocation: { latitude: 17.3850, longitude: 78.4867 } });
              }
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
        <Text style={styles.title}>Set Restaurant Location</Text>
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
        <TouchableOpacity style={styles.confirmBtn} onPress={handleConfirm}>
          <Text style={styles.confirmBtnText}>Confirm Pin Location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20, paddingTop: 60, borderBottomWidth: 1, borderBottomColor: '#eee' },
  backBtn: { marginRight: 15 },
  backText: { fontSize: 24, fontWeight: 'bold' },
  title: { fontSize: 20, fontWeight: 'bold' },
  mapContainer: { flex: 1, position: 'relative' },
  map: { ...StyleSheet.absoluteFillObject },
  markerFixed: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    marginLeft: -20,
    marginTop: -40, // Offset for pin point
    zIndex: 1
  },
  footer: { padding: 20, borderTopWidth: 1, borderTopColor: '#eee' },
  confirmBtn: { backgroundColor: '#00c6ff', padding: 15, borderRadius: 10, alignItems: 'center' },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default LocationPickerScreen;
