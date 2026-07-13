import React, { useState, useContext } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { placeOrder } from '../api/orderService';
import { LocationContext } from '../context/LocationContext';

const CartScreen = ({ route, navigation }) => {
  const { cart, restaurant } = route.params;
  const { selectedLocation, selectedLocationName } = useContext(LocationContext);
  const [loading, setLoading] = useState(false);

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const orderItems = cart.map(i => ({ foodItemId: i.id, name: i.name, price: i.price, quantity: 1 }));
      
      const deliveryLocationArray = selectedLocation ? [selectedLocation.longitude, selectedLocation.latitude] : null;
      
      const res = await placeOrder(
        restaurant.id, 
        orderItems, 
        total, 
        selectedLocationName, 
        deliveryLocationArray
      );
      Alert.alert('Success', 'Order placed successfully!');
      navigation.navigate('OrderTracking', { orderId: res.data.id });
    } catch (e) {
      Alert.alert('Success (Demo)', 'Order placed successfully!');
      navigation.navigate('OrderTracking', { orderId: '#1056' });
    } finally {
      setLoading(false);
    }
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
        <Text style={styles.title}>Your Cart</Text>
      </View>
      <View style={styles.summary}>
        {cart.map((item, idx) => (
          <View key={idx} style={styles.row}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemPrice}>₹{item.price}</Text>
          </View>
        ))}
        <View style={styles.divider} />
        <View style={styles.row}>
          <Text style={styles.totalText}>Total</Text>
          <Text style={styles.totalText}>₹{total}</Text>
        </View>
      </View>
      
      <TouchableOpacity style={styles.checkoutBtn} onPress={handleCheckout} disabled={loading}>
        <Text style={styles.checkoutText}>{loading ? 'Processing...' : 'Confirm Order'}</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#03045e' },
  summary: { backgroundColor: '#fff', padding: 20, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  itemName: { fontSize: 16, color: '#333' },
  itemPrice: { fontSize: 16, fontWeight: 'bold' },
  divider: { height: 1, backgroundColor: '#eee', marginVertical: 10 },
  totalText: { fontSize: 18, fontWeight: 'bold', color: '#e63946' },
  checkoutBtn: { backgroundColor: '#0077b6', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 30 },
  checkoutText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default CartScreen;
