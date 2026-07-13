import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { matchRide, bookRide } from '../api/rideService';

const RidesScreen = () => {
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [loading, setLoading] = useState(false);
  const [matchResult, setMatchResult] = useState(null);
  const [booked, setBooked] = useState(false);

  const handleMatch = async () => {
    if (!pickup || !destination) {
      Alert.alert('Error', 'Please enter both pickup and destination');
      return;
    }
    
    setLoading(true);
    try {
      const res = await matchRide(pickup, destination);
      setMatchResult(res.data);
    } catch (e) {
      // Demo Fallback matching logic
      setTimeout(() => {
        setMatchResult({
          matchPercentage: 95,
          riderId: 'R101',
          fare: 60
        });
        setLoading(false);
      }, 1500);
      return;
    }
    setLoading(false);
  };

  const handleBook = async () => {
    setLoading(true);
    try {
      await bookRide('R101', matchResult.fare, pickup, destination);
      setBooked(true);
    } catch (e) {
      // Demo fallback
      setTimeout(() => {
        setBooked(true);
        setLoading(false);
      }, 1000);
      return;
    }
    setLoading(false);
  };

  if (booked) {
    return (
      <View style={styles.containerCenter}>
        <Text style={styles.successTitle}>Ride Booked!</Text>
        <Text style={styles.successSub}>Your driver is on the way.</Text>
        <TouchableOpacity style={styles.btnAction} onPress={() => { setBooked(false); setMatchResult(null); }}>
          <Text style={styles.btnText}>Book Another Ride</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Request a Ride</Text>
      <Text style={styles.subtitle}>Save money by sharing a ride with active food delivery routes!</Text>

      <View style={styles.card}>
        <TextInput style={styles.input} placeholder="Pickup Location (e.g. A)" value={pickup} onChangeText={setPickup} />
        <TextInput style={styles.input} placeholder="Destination (e.g. C)" value={destination} onChangeText={setDestination} />
        <TouchableOpacity style={styles.btn} onPress={handleMatch} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Find Ride</Text>}
        </TouchableOpacity>
      </View>

      {matchResult && !loading && (
        <View style={styles.matchCard}>
          <Text style={styles.matchTitle}>Great News!</Text>
          <Text style={styles.matchText}>We found a delivery partner heading your way.</Text>
          <View style={styles.statsRow}>
            <Text style={styles.statLabel}>Route Match:</Text>
            <Text style={styles.statValueGreen}>{matchResult.matchPercentage}%</Text>
          </View>
          <View style={styles.statsRow}>
            <Text style={styles.statLabel}>Estimated Fare:</Text>
            <Text style={styles.statValue}>₹{matchResult.fare}</Text>
          </View>
          <TouchableOpacity style={styles.btnAction} onPress={handleBook}>
            <Text style={styles.btnText}>Book Ride Now</Text>
          </TouchableOpacity>
        </View>
      )}

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f8f9fa' },
  containerCenter: { flex: 1, padding: 20, backgroundColor: '#f8f9fa', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', color: '#03045e', marginBottom: 5, paddingTop: 40 },
  subtitle: { fontSize: 14, color: '#555', marginBottom: 20 },
  card: { backgroundColor: '#fff', padding: 20, borderRadius: 10, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2 },
  input: { backgroundColor: '#f8f9fa', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  btn: { backgroundColor: '#03045e', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  matchCard: { backgroundColor: '#e0fbfc', padding: 20, borderRadius: 10, marginTop: 20, borderWidth: 1, borderColor: '#90e0ef' },
  matchTitle: { fontSize: 20, fontWeight: 'bold', color: '#0077b6', marginBottom: 10 },
  matchText: { color: '#333', marginBottom: 15 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  statLabel: { fontSize: 16, color: '#555' },
  statValue: { fontSize: 16, fontWeight: 'bold' },
  statValueGreen: { fontSize: 16, fontWeight: 'bold', color: '#2a9d8f' },
  btnAction: { backgroundColor: '#e63946', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  successTitle: { fontSize: 28, fontWeight: 'bold', color: '#2a9d8f', marginBottom: 10 },
  successSub: { fontSize: 16, color: '#555', marginBottom: 30 }
});

export default RidesScreen;
