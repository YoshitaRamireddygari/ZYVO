import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import axios from '../api/axiosConfig';

const OrdersScreen = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [])
  );

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/orders/rider/history');
      setHistory(res.data || []);
    } catch (e) {
      console.log('Error fetching history:', e);
    } finally {
      setLoading(false);
    }
  };

  const renderItem = ({ item }) => {
    const dateObj = new Date(item.createdAt);
    const dateStr = dateObj.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    const timeStr = dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    const itemsList = item.items ? item.items.map(i => i.name).join(', ') : 'Items unknown';

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.orderId}>Order #{item.id.substring(0, 8)}</Text>
          <Text style={styles.statusText}>✅ Delivered</Text>
        </View>
        <Text style={styles.dateText}>{dateStr} at {timeStr}</Text>
        
        <View style={styles.detailsContainer}>
          <Text style={styles.detailTitle}>Items:</Text>
          <Text style={styles.detailValue}>{itemsList}</Text>
        </View>

        <View style={styles.detailsContainer}>
          <Text style={styles.detailTitle}>Delivered To:</Text>
          <Text style={styles.detailValue}>{item.deliveryAddress || 'Customer Address'}</Text>
        </View>
        
        <View style={styles.footer}>
          <Text style={styles.footerText}>Customer Bill: ₹{item.totalAmount}</Text>
          <Text style={styles.earningText}>Your Earning: ₹50</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1a2a6c', '#11998e']} style={styles.header}>
        <Text style={styles.title}>Order History</Text>
      </LinearGradient>
      
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#11998e" />
        </View>
      ) : history.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>You haven't delivered any orders yet.</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: { padding: 25, paddingTop: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 15, elevation: 10 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#888', fontStyle: 'italic' },
  list: { padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 15, padding: 20, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  orderId: { fontSize: 18, fontWeight: 'bold', color: '#1a2a6c' },
  statusText: { color: '#2a9d8f', fontWeight: 'bold', backgroundColor: '#e9f5f4', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, overflow: 'hidden' },
  dateText: { color: '#666', fontSize: 14, fontWeight: '500', marginBottom: 15 },
  detailsContainer: { marginBottom: 10 },
  detailTitle: { fontSize: 14, color: '#666', fontWeight: '600' },
  detailValue: { fontSize: 15, color: '#333', marginTop: 2 },
  footer: { borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 15, marginTop: 5, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerText: { color: '#666', fontSize: 14 },
  earningText: { color: '#00b09b', fontSize: 16, fontWeight: 'bold' }
});

export default OrdersScreen;
