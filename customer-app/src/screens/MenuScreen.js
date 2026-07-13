import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import axios from '../api/axiosConfig';

const MenuScreen = ({ route, navigation }) => {
  const { restaurant } = route.params;
  const [cart, setCart] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await axios.get(`/foods/${restaurant.id}`);
        setMenuItems(res.data);
      } catch (err) {
        console.error('Failed to fetch menu items', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, [restaurant.id]);

  const addToCart = (item) => {
    setCart([...cart, item]);
    Alert.alert('Added to Cart', `${item.name} added.`);
  };

  return (
    <View style={styles.container}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20, paddingTop: 40 }}>
        <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={{ paddingRight: 15, paddingVertical: 5 }}
        >
          <Text style={{ fontSize: 28, color: '#03045e' }}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{restaurant.name} Menu</Text>
      </View>
      
      {loading ? (
        <ActivityIndicator size="large" color="#0077b6" style={{marginTop: 20}} />
      ) : menuItems.length === 0 ? (
        <Text style={{textAlign: 'center', color: '#888', marginTop: 20}}>No menu items available.</Text>
      ) : (
        <FlatList 
          data={menuItems}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>{item.name}</Text>
                <Text style={styles.cardSubtitle}>₹{item.price}</Text>
                {item.imageUrl ? (
                  <img src={item.imageUrl} style={{width: 80, height: 80, borderRadius: 10, marginTop: 10, objectFit: 'cover'}} />
                ) : (
                  <View style={{width: 80, height: 80, borderRadius: 10, backgroundColor: '#eee', marginTop: 10, justifyContent: 'center', alignItems: 'center'}}>
                    <Text>No Image</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity style={styles.btn} onPress={() => addToCart(item)}>
                <Text style={styles.btnText}>Add</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {cart.length > 0 && (
        <TouchableOpacity style={styles.checkoutBtn} onPress={() => navigation.navigate('Cart', { cart, restaurant })}>
          <Text style={styles.checkoutText}>View Cart ({cart.length})</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#03045e' },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 20, borderRadius: 10, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  cardTitle: { fontSize: 18, fontWeight: 'bold' },
  cardSubtitle: { color: '#0077b6', marginTop: 5, fontWeight: 'bold' },
  btn: { backgroundColor: '#0077b6', padding: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontWeight: 'bold' },
  checkoutBtn: { backgroundColor: '#e63946', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  checkoutText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default MenuScreen;
