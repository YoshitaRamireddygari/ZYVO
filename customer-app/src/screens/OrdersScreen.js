import React, { useState, useEffect, useContext } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { AuthContext } from '../context/AuthContext';
import axios from '../api/axiosConfig';

const OrdersScreen = ({ navigation }) => {
  const { userInfo } = useContext(AuthContext);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('/orders/user');
      setOrders(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const activeOrders = orders.filter(o => o.status !== 'DELIVERED');
  const pastOrders = orders.filter(o => o.status === 'DELIVERED').sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

  const handleReorder = (order) => {
    // Construct cart items from order items
    const reorderCart = order.items.map(item => ({
      id: item.foodItemId,
      name: item.name || `Item`,
      price: item.price
    }));
    
    // Navigate to CartScreen with reconstructed cart and restaurant info
    navigation.navigate('Cart', { 
      cart: reorderCart, 
      restaurant: { id: order.restaurantId, name: 'Reorder' }
    });
  };

  const renderOrderCard = (order, isActive) => {
    const orderDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Just now';
    return (
      <View key={order.id} style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.orderId}>Order #{order.id.substring(order.id.length - 6)}</Text>
          <Text style={[styles.status, isActive ? styles.statusActive : styles.statusPast]}>
            {order.status.replace(/_/g, ' ')}
          </Text>
        </View>
        <Text style={styles.dateText}>{orderDate}</Text>
        
        <View style={styles.itemsList}>
          {order.items.map((item, idx) => (
            <Text key={idx} style={styles.itemText}>{item.quantity || 1}x {item.name || 'Item'}</Text>
          ))}
        </View>
        <View style={styles.cardFooter}>
          <Text style={styles.total}>Total: ₹{order.totalAmount}</Text>
          {isActive ? (
            <TouchableOpacity style={styles.actionBtn} onPress={() => navigation.navigate('OrderTracking', { orderId: order.id })}>
              <Text style={styles.actionBtnText}>Track Order</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={[styles.actionBtn, {backgroundColor: '#e0fbfc'}]} onPress={() => handleReorder(order)}>
              <Text style={[styles.actionBtnText, {color: '#0077b6'}]}>Reorder</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#0077b6" /></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.pageTitle}>Your Orders</Text>
      
      {activeOrders.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Active Orders</Text>
          {activeOrders.map(o => renderOrderCard(o, true))}
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Past Orders</Text>
        {pastOrders.length === 0 ? (
          <Text style={styles.emptyText}>No past orders yet.</Text>
        ) : (
          pastOrders.map(o => renderOrderCard(o, false))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5', padding: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  pageTitle: { fontSize: 28, fontWeight: 'bold', color: '#03045e', marginBottom: 20, paddingTop: 40 },
  section: { marginBottom: 30 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', marginBottom: 15 },
  emptyText: { color: '#888', fontStyle: 'italic' },
  card: { backgroundColor: '#fff', borderRadius: 15, padding: 15, marginBottom: 15, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  orderId: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  status: { fontSize: 14, fontWeight: 'bold', textTransform: 'capitalize' },
  statusActive: { color: '#ff7b00' },
  statusPast: { color: '#00b09b' },
  dateText: { color: '#888', fontSize: 12, marginBottom: 10 },
  itemsList: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: '#eee', paddingVertical: 10, marginBottom: 10 },
  itemText: { color: '#555', marginBottom: 5 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  total: { fontSize: 16, fontWeight: 'bold', color: '#000' },
  actionBtn: { backgroundColor: '#0077b6', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
  actionBtnText: { color: '#fff', fontWeight: 'bold' }
});

export default OrdersScreen;
