import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Alert, TextInput, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { AuthContext } from '../context/AuthContext';
import { LocationContext } from '../context/LocationContext';
import axios from '../api/axiosConfig';

const HomeScreen = ({ navigation }) => {
  const { userInfo, logout } = useContext(AuthContext);
  const [restaurants, setRestaurants] = useState([]);
  const [riders, setRiders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { selectedLocation, setSelectedLocation, selectedLocationName, setSelectedLocationName } = useContext(LocationContext);
  
  // Search and Category State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  
  const displayName = userInfo?.name || 'User';

  useEffect(() => {
    (async () => {
      let loc = selectedLocation;

      if (!loc) {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Location permission is needed to show nearby restaurants and riders.');
          setSelectedLocationName('Location Access Denied');
          setLoading(false);
          return;
        }

        try {
          const position = await Promise.race([
            Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
            new Promise((_, reject) => setTimeout(() => reject(new Error('Location Timeout')), 5000))
          ]);
          loc = position.coords;
        } catch (locationError) {
          console.warn("Location fetch timed out or failed, using default coordinates.", locationError);
          loc = { latitude: 40.758896, longitude: -73.985130 }; // NYC
        }
        
        setSelectedLocation(loc);
        
        try {
          const geocode = await Location.reverseGeocodeAsync({
            latitude: loc.latitude,
            longitude: loc.longitude
          });
          if (geocode && geocode.length > 0) {
              const addr = geocode[0];
              const name = addr.street || addr.district || addr.city || 'Unknown Location';
              const city = addr.city || addr.region || '';
              setSelectedLocationName(city ? `${name}, ${city}` : name);
          } else {
              setSelectedLocationName('Location found');
          }
        } catch (e) {
          console.warn('Reverse geocode failed', e);
          setSelectedLocationName('Coordinates found');
        }
      }

      try {
        const [resRest, resRiders] = await Promise.all([
          axios.get(`/restaurants/nearby?lat=${loc.latitude}&lng=${loc.longitude}&radius=20`),
          axios.get(`/locations/active?lat=${loc.latitude}&lng=${loc.longitude}&radius=20`)
        ]);
        setRestaurants(resRest.data);
        setRiders(resRiders.data);
      } catch (err) {
        console.error('Failed to fetch nearby data', err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
      if (selectedLocation) {
         handleSearch(searchQuery, selectedCategory);
      }
  }, [searchQuery, selectedCategory, selectedLocation]);

  const handleSearch = async (query, category) => {
    if (!query && !category) {
        setSearchResults([]);
        setIsSearching(false);
        return;
    }
    
    setIsSearching(true);
    const textToSearch = query || category || '';
    
    try {
        const lat = selectedLocation ? selectedLocation.latitude : 40.758896;
        const lng = selectedLocation ? selectedLocation.longitude : -73.985130;
        const res = await axios.get(`/foods/search?query=${textToSearch}&lat=${lat}&lng=${lng}&radius=20`);
        setSearchResults(res.data);
    } catch (err) {
        console.error("Search failed", err);
    } finally {
        setIsSearching(false);
    }
  };

  const handleCategoryClick = (category) => {
    if (selectedCategory === category.name) {
        setSelectedCategory(null);
        handleSearch(searchQuery, null);
    } else {
        setSelectedCategory(category.name);
        setSearchQuery(''); // Clear text when clicking category
        handleSearch('', category.query);
    }
  };

  const handleSearchSubmit = () => {
    handleSearch(searchQuery, null);
  };

  const categories = [
    { id: '1', name: 'Offers', icon: '🏷️', query: 'offer' },
    { id: '2', name: 'Pizza', icon: '🍕', query: 'pizza' },
    { id: '3', name: 'Burgers', icon: '🍔', query: 'burger' },
    { id: '4', name: 'Healthy', icon: '🥗', query: 'healthy' },
    { id: '5', name: 'Desserts', icon: '🍰', query: 'dessert' },
  ];

  return (
    <ScrollView style={styles.container}>
      <LinearGradient colors={['#0f2027', '#203a43']} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Hello, {displayName}</Text>
            <Text style={styles.subtitle}>What are you craving today?</Text>
            <TouchableOpacity 
                style={{flexDirection: 'row', alignItems: 'center', marginTop: 10}}
                onPress={() => navigation.navigate('LocationPicker')}
            >
                <Text style={{fontSize: 16, marginRight: 5}}>📍</Text>
                <Text style={{color: '#fff', fontSize: 13, opacity: 0.9, flexWrap: 'wrap', maxWidth: 200, textDecorationLine: 'underline'}}>
                    Delivering to: {selectedLocationName}
                </Text>
                <Text style={{fontSize: 12, color: '#fff', marginLeft: 5}}>▼</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        {/* SEARCH BAR */}
        <View style={styles.searchContainer}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput 
            style={styles.searchInput}
            placeholder="Search for food items... (within 20km)"
            placeholderTextColor="#888"
            value={searchQuery}
            onChangeText={(text) => {
                setSearchQuery(text);
                if (text.length > 0) setSelectedCategory(null); // clear category when typing
                if (text.length > 2 || text.length === 0) handleSearch(text, null);
            }}
            onSubmitEditing={handleSearchSubmit}
          />
        </View>
      </LinearGradient>

      {/* PROMOTIONAL CAROUSEL */}
      <View style={{ marginTop: 20 }}>
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.promoScroll}>
            <TouchableOpacity 
                style={[styles.promoCard, { backgroundColor: '#ff9a9e' }]}
                onPress={() => { setSearchQuery(' '); handleSearch(' ', null); }}
            >
                <View>
                    <Text style={styles.promoTitle}>15% OFF Today!</Text>
                    <Text style={styles.promoSub}>On all items. Grab it now.</Text>
                </View>
                <Text style={{fontSize: 50}}>🎉</Text>
            </TouchableOpacity>
            <TouchableOpacity 
                style={[styles.promoCard, { backgroundColor: '#a1c4fd' }]}
                onPress={() => { setSearchQuery(' '); handleSearch(' ', null); }}
            >
                <View>
                    <Text style={styles.promoTitle}>Free Delivery 🛵</Text>
                    <Text style={styles.promoSub}>For orders over ₹500.</Text>
                </View>
                <Text style={{fontSize: 50}}>⚡</Text>
            </TouchableOpacity>
        </ScrollView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Explore Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {categories.map((cat) => (
            <TouchableOpacity 
                key={cat.id} 
                style={[styles.categoryItem, selectedCategory === cat.name && styles.categoryItemSelected]}
                onPress={() => handleCategoryClick(cat)}
            >
              <View style={[styles.iconContainer, selectedCategory === cat.name && { backgroundColor: '#e0fbfc' }]}>
                <Text style={styles.categoryIcon}>{cat.icon}</Text>
              </View>
              <Text style={[styles.categoryName, selectedCategory === cat.name && { color: '#0077b6', fontWeight: 'bold' }]}>{cat.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15}}>
            <Text style={styles.sectionTitle} style={{fontSize: 22, fontWeight: '800', color: '#1a1a1a'}}>
                {(searchQuery || selectedCategory) ? `Search Results` : `Nearby Restaurants`}
            </Text>
            {(searchQuery || selectedCategory) ? (
                <TouchableOpacity onPress={() => { setSearchQuery(''); setSelectedCategory(null); handleSearch('', null); }}>
                    <Text style={{color: '#ff4d4d', fontWeight: 'bold', padding: 5}}>✕ Clear</Text>
                </TouchableOpacity>
            ) : null}
        </View>
        
        {loading || isSearching ? (
          <ActivityIndicator size="large" color="#00c6ff" style={{marginTop: 20}} />
        ) : (searchQuery || selectedCategory) ? (
            // SEARCH RESULTS (FOOD ITEMS)
            searchResults.length === 0 ? (
                <Text style={{textAlign: 'center', color: '#888', marginTop: 20}}>No food items found matching your search.</Text>
            ) : (
                searchResults.map((food) => (
                    <TouchableOpacity 
                        key={food.id} 
                        style={styles.foodCard} 
                        onPress={() => navigation.navigate('Menu', { restaurant: { id: food.restaurantId, name: 'Restaurant' } })}
                    >
                        <View style={styles.foodInfo}>
                            <Text style={styles.foodName}>{food.name}</Text>
                            <Text style={styles.foodPrice}>₹{food.price}</Text>
                            <Text style={styles.foodSub}>Tap to view restaurant menu</Text>
                        </View>
                        {food.imageUrl ? (
                            <img src={food.imageUrl} style={{width: 70, height: 70, borderRadius: 10, objectFit: 'cover'}} />
                        ) : (
                            <View style={styles.foodImagePlaceholder}><Text>🍽️</Text></View>
                        )}
                    </TouchableOpacity>
                ))
            )
        ) : (
          // DEFAULT: NEARBY RESTAURANTS
          restaurants.length === 0 ? (
            <Text style={{textAlign: 'center', color: '#888', marginTop: 20}}>No nearby restaurants found.</Text>
          ) : (
            restaurants.map((rest) => (
              <TouchableOpacity key={rest.id} style={styles.card} onPress={() => navigation.navigate('Menu', { restaurant: rest })}>
                {rest.imageUrl ? (
                  <View style={styles.cardImageContainer}>
                    <img src={rest.imageUrl} alt={rest.name} style={{width: '100%', height: 150, objectFit: 'cover'}} />
                  </View>
                ) : (
                  <View style={styles.cardImagePlaceholder}>
                    <Text style={{fontSize: 40}}>🍽️</Text>
                  </View>
                )}
                <View style={styles.cardBody}>
                  <Text style={styles.cardTitle}>{rest.name}</Text>
                  <Text style={styles.cardSubtitle}>{rest.address} • {rest.rating} ⭐</Text>
                  {rest.distance && (
                    <Text style={styles.distanceText}>📍 {rest.distance.toFixed(1)} km away</Text>
                  )}
                </View>
              </TouchableOpacity>
            ))
          )
        )}
      </View>

      {!searchQuery && !selectedCategory && (
        <View style={styles.section}>
            <Text style={styles.sectionTitle}>Nearby Active Riders</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
            {loading ? (
                <ActivityIndicator size="small" color="#00c6ff" style={{marginTop: 20}} />
            ) : riders.length === 0 ? (
                <Text style={{color: '#888', marginTop: 10, fontStyle: 'italic'}}>No riders currently nearby.</Text>
            ) : (
                riders.map((rider) => (
                <View key={rider.id} style={styles.riderCard}>
                    <Text style={styles.riderIcon}>🛵</Text>
                    <Text style={styles.riderName}>Rider {rider.riderId}</Text>
                    {rider.distance && (
                    <Text style={styles.riderDistance}>{rider.distance.toFixed(1)} km</Text>
                    )}
                </View>
                ))
            )}
            </ScrollView>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: { padding: 25, paddingTop: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 15, elevation: 10 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 16, color: '#00c6ff', marginTop: 5 },
  logoutBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  logoutText: { color: '#fff', fontWeight: 'bold' },
  searchContainer: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 25, paddingHorizontal: 20, paddingVertical: 12, alignItems: 'center' },
  searchIcon: { fontSize: 18, marginRight: 10 },
  searchInput: { flex: 1, fontSize: 16, color: '#333', outlineStyle: 'none' },
  promoScroll: { paddingHorizontal: 20 },
  promoCard: { width: 300, height: 120, borderRadius: 20, padding: 20, marginRight: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  promoTitle: { fontSize: 22, fontWeight: 'bold', color: '#fff' },
  promoSub: { color: '#fff', marginTop: 5, fontSize: 14, opacity: 0.9 },
  section: { padding: 20 },
  sectionTitle: { fontSize: 22, fontWeight: '800', color: '#1a1a1a', marginBottom: 15 },
  categoryScroll: { paddingBottom: 10 },
  categoryItem: { alignItems: 'center', marginRight: 20, opacity: 0.8 },
  categoryItemSelected: { opacity: 1 },
  iconContainer: { backgroundColor: '#fff', padding: 20, borderRadius: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5, marginBottom: 8 },
  categoryIcon: { fontSize: 30 },
  categoryName: { fontWeight: '600', color: '#444' },
  card: { backgroundColor: '#fff', borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 15, elevation: 8, marginBottom: 20 },
  cardImagePlaceholder: { height: 150, backgroundColor: '#e0fbfc', justifyContent: 'center', alignItems: 'center' },
  cardBody: { padding: 20 },
  cardTitle: { fontSize: 20, fontWeight: 'bold', color: '#222' },
  cardSubtitle: { color: '#666', marginTop: 5 },
  distanceText: { color: '#00b09b', fontWeight: 'bold', marginTop: 5 },
  foodCard: { flexDirection: 'row', backgroundColor: '#fff', padding: 15, borderRadius: 15, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2, alignItems: 'center', justifyContent: 'space-between' },
  foodInfo: { flex: 1 },
  foodName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  foodPrice: { fontSize: 16, color: '#0077b6', fontWeight: 'bold', marginTop: 5 },
  foodSub: { fontSize: 12, color: '#999', marginTop: 5 },
  foodImagePlaceholder: { width: 70, height: 70, borderRadius: 10, backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center' },
  riderCard: { backgroundColor: '#fff', padding: 15, borderRadius: 15, marginRight: 15, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5, width: 120 },
  riderIcon: { fontSize: 30, marginBottom: 10 },
  riderName: { fontWeight: 'bold', color: '#333' },
  riderDistance: { color: '#888', marginTop: 5, fontSize: 12 }
});

export default HomeScreen;
