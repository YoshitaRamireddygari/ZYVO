import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { getRestaurants } from '../api/orderService';

const RestaurantListScreen = ({ navigation }) => {
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    getRestaurants().then(res => setRestaurants(res.data)).catch(() => {
      setRestaurants([
        { id: 'r1', name: 'Burger King', rating: 4.5, cuisine: 'Fast Food' },
        { id: 'r2', name: 'Pizza Hut', rating: 4.2, cuisine: 'Italian' }
      ]);
    });
  }, []);

  return (
    <View style={styles.container}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20, paddingTop: 40 }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ paddingRight: 15 }}>
          <Text style={{ fontSize: 24, color: '#03045e' }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>All Restaurants</Text>
      </View>
      <FlatList 
        data={restaurants}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('Menu', { restaurant: item })}>
            {item.imageUrl ? (
              <View style={{height: 120, width: '100%', borderTopLeftRadius: 10, borderTopRightRadius: 10, overflow: 'hidden'}}>
                <img src={item.imageUrl} alt={item.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
              </View>
            ) : null}
            <View style={{padding: item.imageUrl ? 15 : 0}}>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSubtitle}>{item.address} • ⭐ {item.rating || 'New'}</Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#03045e' },
  card: { backgroundColor: '#fff', borderRadius: 10, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2, overflow: 'hidden' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', paddingHorizontal: 20, paddingTop: 15 },
  cardSubtitle: { color: '#555', marginTop: 5, paddingHorizontal: 20, paddingBottom: 15 }
});

export default RestaurantListScreen;
