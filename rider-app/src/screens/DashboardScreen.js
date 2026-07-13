import React, { useContext, useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Switch, TouchableOpacity, Alert, Animated, ScrollView } from 'react-native';
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../context/AuthContext';
import WebSocketService from '../api/websocketService';
import axios from '../api/axiosConfig';

const DashboardScreen = () => {
  const { userInfo } = useContext(AuthContext);
  const [isOnline, setIsOnline] = useState(false);
  const [locationSub, setLocationSub] = useState(null);
  
  const [metrics, setMetrics] = useState({ earnings: 0, deliveries: 0 });
  const [activeOrder, setActiveOrder] = useState(null);
  const [availableOrders, setAvailableOrders] = useState([]);

  const pulseAnim = useRef(new Animated.Value(1)).current;

  const fetchData = async () => {
    try {
      const [metricsRes, activeRes, availableRes] = await Promise.all([
        axios.get('/orders/rider/metrics'),
        axios.get('/orders/rider/active'),
        axios.get('/orders/available')
      ]);
      
      setMetrics(metricsRes.data);
      
      if (activeRes.status === 204 || !activeRes.data) {
        setActiveOrder(null);
      } else {
        setActiveOrder(activeRes.data);
      }

      setAvailableOrders(availableRes.data || []);
    } catch (error) {
      console.log('Error fetching rider data', error);
    }
  };

  useEffect(() => {
    let intervalId;
    if (isOnline) {
      WebSocketService.connect();
      startLocationTracking();
      fetchData();
      
      intervalId = setInterval(() => {
        fetchData();
      }, 5000);

      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 800, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true })
        ])
      ).start();
    } else {
      WebSocketService.disconnect();
      stopLocationTracking();
      pulseAnim.setValue(1);
      setActiveOrder(null);
      setAvailableOrders([]);
    }

    return () => {
      stopLocationTracking();
      WebSocketService.disconnect();
      if (intervalId) clearInterval(intervalId);
    };
  }, [isOnline]);

  const startLocationTracking = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location permission is required to go online.');
      setIsOnline(false);
      return;
    }

    const sub = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 5000,
        distanceInterval: 10,
      },
      (location) => {
        const { latitude, longitude } = location.coords;
        console.log(`Broadcasting location: ${latitude}, ${longitude}`);
        WebSocketService.broadcastLocation(userInfo?.id || 'R101', latitude, longitude);
      }
    );
    setLocationSub(sub);
  };

  const stopLocationTracking = () => {
    if (locationSub) {
      locationSub.remove();
      setLocationSub(null);
    }
  };

  const updateOrderStatus = async (orderId, endpoint) => {
    try {
      await axios.put(`/orders/${orderId}/${endpoint}`);
      fetchData(); // Refresh UI immediately
    } catch (e) {
      Alert.alert('Error', 'Could not update order status.');
      console.error(e);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1a2a6c', '#11998e']} style={styles.header}>
        <Text style={styles.title}>Rider Dashboard</Text>
        <Text style={styles.subtitle}>Welcome, {userInfo?.name || 'Rider'}</Text>
      </LinearGradient>

      <Animated.View style={[styles.statusContainer, isOnline && { transform: [{ scale: pulseAnim }] }]}>
        <Text style={styles.statusText}>{isOnline ? '🟢 You are ONLINE' : '🔴 You are OFFLINE'}</Text>
        <Switch 
          value={isOnline} 
          onValueChange={setIsOnline} 
          trackColor={{ false: '#767577', true: '#38ef7d' }}
          thumbColor={isOnline ? '#11998e' : '#f4f3f4'}
        />
      </Animated.View>

      <View style={styles.metricsContainer}>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>₹{metrics.earnings}</Text>
          <Text style={styles.metricLabel}>Today's Earnings</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricValue}>{metrics.deliveries}</Text>
          <Text style={styles.metricLabel}>Deliveries</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.section} showsVerticalScrollIndicator={false}>
        
        {isOnline ? (
          <>
            {activeOrder ? (
              <View>
                <Text style={styles.sectionTitle}>Active Order</Text>
                <View style={styles.card}>
                  <Text style={styles.cardTitle}>Order #{activeOrder.id.substring(0, 8)}</Text>
                  <Text style={styles.cardSubtitle}>Customer Bill: ₹{activeOrder.totalAmount}</Text>
                  <Text style={styles.cardSubtitle}>Your Earning: ₹50</Text>
                  <Text style={styles.cardSubtitle}>Deliver to: {activeOrder.deliveryAddress || 'Customer Address'}</Text>
                  
                  {activeOrder.status === 'ACCEPTED' && (
                    <TouchableOpacity style={styles.btnAction} onPress={() => updateOrderStatus(activeOrder.id, 'pickup')}>
                      <Text style={styles.btnText}>Confirm Pickup</Text>
                    </TouchableOpacity>
                  )}
                  {activeOrder.status === 'PICKED_UP' && (
                    <TouchableOpacity style={{backgroundColor: '#2a9d8f', borderRadius: 8, overflow: 'hidden'}} onPress={() => updateOrderStatus(activeOrder.id, 'deliver')}>
                       <LinearGradient colors={['#11998e', '#38ef7d']} style={styles.gradientBtn} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                        <Text style={styles.btnText}>Mark Delivered</Text>
                       </LinearGradient>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ) : (
              <View>
                <Text style={styles.sectionTitle}>Available Orders</Text>
                {availableOrders.length === 0 ? (
                  <Text style={styles.emptyText}>Waiting for orders...</Text>
                ) : (
                  availableOrders.map(order => (
                    <View key={order.id} style={styles.card}>
                      <Text style={styles.cardTitle}>New Order!</Text>
                      <Text style={styles.cardSubtitle}>Customer Bill: ₹{order.totalAmount}</Text>
                      <Text style={styles.cardSubtitle}>Your Earning: ₹50</Text>
                      <Text style={styles.cardSubtitle}>Deliver to: {order.deliveryAddress || 'Customer Address'}</Text>
                      
                      <TouchableOpacity style={styles.btn} onPress={() => updateOrderStatus(order.id, 'accept')}>
                        <LinearGradient colors={['#00b09b', '#96c93d']} style={styles.gradientBtn} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                          <Text style={styles.btnText}>Accept Order</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            )}
          </>
        ) : (
          <Text style={styles.emptyText}>Go online to receive orders.</Text>
        )}
      </ScrollView>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f2f5' },
  header: { padding: 25, paddingTop: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 15, elevation: 10 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff' },
  subtitle: { fontSize: 16, color: '#e0fbfc', marginTop: 5, fontWeight: '500' },
  statusContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, backgroundColor: '#fff', borderRadius: 15, margin: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  statusText: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  metricsContainer: { flexDirection: 'row', paddingHorizontal: 20, paddingBottom: 20, justifyContent: 'space-between' },
  metricCard: { backgroundColor: '#fff', width: '48%', padding: 20, borderRadius: 15, alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 15, elevation: 5 },
  metricValue: { fontSize: 26, fontWeight: '900', color: '#11998e' },
  metricLabel: { color: '#666', marginTop: 5, fontWeight: '600' },
  section: { paddingHorizontal: 20, paddingBottom: 20 },
  sectionTitle: { fontSize: 22, fontWeight: '800', color: '#1a2a6c', marginBottom: 15 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 15, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 15, elevation: 5 },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#222' },
  cardSubtitle: { color: '#666', marginTop: 5, marginBottom: 10 },
  btn: { borderRadius: 8, overflow: 'hidden', shadowColor: '#00b09b', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  btnAction: { backgroundColor: '#e63946', padding: 16, borderRadius: 8, alignItems: 'center', shadowColor: '#e63946', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.3, shadowRadius: 10, elevation: 5 },
  gradientBtn: { padding: 16, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  emptyText: { color: '#888', fontStyle: 'italic', textAlign: 'center', marginTop: 10 }
});

export default DashboardScreen;
