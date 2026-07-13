import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect } from '@react-navigation/native';
import axios from '../api/axiosConfig';

const EarningsScreen = () => {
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

  const totalEarnings = history.length * 50;

  const renderItem = ({ item }) => {
    const dateObj = new Date(item.createdAt);
    const dateStr = dateObj.toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    const timeStr = dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.orderId}>Order #{item.id.substring(0, 8)}</Text>
          <Text style={styles.earningText}>+₹50</Text>
        </View>
        <Text style={styles.dateText}>{dateStr} at {timeStr}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1a2a6c', '#11998e']} style={styles.header}>
        <Text style={styles.title}>Earnings History</Text>
        <View style={styles.totalContainer}>
          <Text style={styles.totalLabel}>Total Earned</Text>
          <Text style={styles.totalValue}>₹{totalEarnings}</Text>
        </View>
      </LinearGradient>
      
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#11998e" />
        </View>
      ) : history.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>You haven't earned anything yet.</Text>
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
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
  totalContainer: { backgroundColor: 'rgba(255, 255, 255, 0.2)', padding: 15, borderRadius: 15, alignItems: 'center' },
  totalLabel: { color: '#e0fbfc', fontSize: 16, fontWeight: '600' },
  totalValue: { color: '#fff', fontSize: 36, fontWeight: '900', marginTop: 5 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#888', fontStyle: 'italic' },
  list: { padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 15, padding: 20, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 5 },
  orderId: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  earningText: { color: '#38ef7d', fontSize: 20, fontWeight: '900' },
  dateText: { color: '#666', fontSize: 14, fontWeight: '500' }
});

export default EarningsScreen;
