import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';

const KycScreen = ({ navigation }) => {
  const [vehicle, setVehicle] = useState('');
  const [license, setLicense] = useState('');

  const handleSubmit = () => {
    Alert.alert('KYC Submitted', 'Your documents are under review.');
    navigation.navigate('Login');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Rider KYC</Text>
      <TextInput style={styles.input} placeholder="Vehicle Number" value={vehicle} onChangeText={setVehicle} />
      <TextInput style={styles.input} placeholder="Driver License No." value={license} onChangeText={setLicense} />
      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Submit KYC</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Skip for now</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f8f9fa' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#03045e', marginBottom: 40, textAlign: 'center' },
  input: { backgroundColor: '#fff', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#ddd' },
  button: { backgroundColor: '#0077b6', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  link: { color: '#0077b6', textAlign: 'center', marginTop: 20, fontWeight: 'bold' }
});

export default KycScreen;
