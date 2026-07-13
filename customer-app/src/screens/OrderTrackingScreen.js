import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import axios from '../api/axiosConfig';

const OrderTrackingScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const statuses = ['PENDING', 'ACCEPTED', 'PICKED_UP', 'DELIVERED'];
  const statusMessages = {
    'PENDING': 'Searching for Delivery Partner...',
    'ACCEPTED': 'Rider Assigned. Heading to Restaurant.',
    'PICKED_UP': 'Rider is on the way to you!',
    'DELIVERED': 'Enjoy your food!'
  };

  const fetchOrder = async () => {
    try {
      const res = await axios.get(`/orders/${orderId}`);
      setOrder(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
    const interval = setInterval(fetchOrder, 5000); // Live poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#0077b6" /></View>;
  }

  if (!order) {
    return <View style={styles.center}><Text>Order not found</Text></View>;
  }

  const currentStatusIndex = statuses.indexOf(order.status);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Status</Text>
      
      <View style={styles.card}>
        <Text style={styles.orderId}>Order #{order.id.substring(order.id.length - 6)}</Text>
        <Text style={styles.status}>Status: {statusMessages[order.status] || order.status}</Text>
        
        <View style={styles.timeline}>
          {statuses.map((status, index) => {
            const isCompleted = index <= currentStatusIndex;
            return (
              <Text key={status} style={isCompleted ? styles.timelineItem : styles.timelineItemPending}>
                {isCompleted ? '✅' : '⚪'} {status.replace(/_/g, ' ')}
              </Text>
            );
          })}
        </View>
      </View>

      <TouchableOpacity style={styles.btn} onPress={() => navigation.navigate('MainTabs')}>
        <Text style={styles.btnText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#03045e', marginBottom: 20, paddingTop: 40 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  orderId: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  status: { color: '#0077b6', fontSize: 16, fontWeight: 'bold', marginBottom: 20 },
  timeline: { paddingLeft: 10, borderLeftWidth: 2, borderColor: '#eee' },
  timelineItem: { fontSize: 16, color: '#333', marginBottom: 15 },
  timelineItemPending: { fontSize: 16, color: '#aaa', marginBottom: 15 },
  btn: { backgroundColor: '#03045e', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 30 },
  btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});

export default OrderTrackingScreen;
