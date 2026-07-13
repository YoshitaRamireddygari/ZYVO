import React, { useState, useContext, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, useWindowDimensions, Animated, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { AuthContext } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

const RegisterScreen = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phone, setPhone] = useState('');
    const [restaurantName, setRestaurantName] = useState('');
    const [restaurantAddress, setRestaurantAddress] = useState('');
    
    const { registerOwner, isLoading } = useContext(AuthContext);
    const navigation = useNavigation();
    const { width } = useWindowDimensions();
    const isDesktop = width > 800;

    const floatAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.loop(
            Animated.sequence([
                Animated.timing(floatAnim, { toValue: -15, duration: 2000, useNativeDriver: true }),
                Animated.timing(floatAnim, { toValue: 0, duration: 2000, useNativeDriver: true })
            ])
        ).start();
    }, [floatAnim]);

    const handleRegister = async () => {
        if (!name || !email || !password || !phone || !restaurantName || !restaurantAddress) {
            Alert.alert('Missing Fields', 'Please fill in all required fields.');
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            Alert.alert('Invalid Email', 'Please enter a valid email address.');
            return;
        }
        
        const phoneRegex = /^\d{10}$/;
        if (!phoneRegex.test(phone)) {
            Alert.alert('Invalid Phone', 'Please enter a valid 10-digit mobile number.');
            return;
        }
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                return Alert.alert('Permission Denied', 'We need your location to register the restaurant!');
            }
            let loc = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = loc.coords;

            await registerOwner(name, email, password, phone, 'Other', restaurantName, restaurantAddress, latitude, longitude);
        } catch (e) {
            Alert.alert('Registration Failed', 'Could not register your account. Please try a different email.');
        }
    };

    return (
        <LinearGradient colors={['#141E30', '#243B55']} style={[styles.container, isDesktop && styles.rowContainer]}>
            
            {isDesktop && (
                <View style={styles.leftPane}>
                    <Animated.Image 
                        source={require('../../assets/3d_restaurant.jpg')} 
                        style={[styles.image3d, { transform: [{ translateY: floatAnim }] }]}
                    />
                    <Text style={styles.brandingTitle}>Grow with Zyvo</Text>
                    <Text style={styles.brandingSubtitle}>Join thousands of restaurants tracking their menus and orders in real-time.</Text>
                </View>
            )}

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.rightPane}>
                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <View style={styles.card}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={{position: 'absolute', top: 20, left: 20, zIndex: 10}}>
                            <Text style={{fontSize: 24, color: '#fff'}}>←</Text>
                        </TouchableOpacity>
                        <Text style={styles.title}>Join Zyvo</Text>
                        <Text style={styles.subtitle}>Register your Restaurant</Text>
                        
                        <Text style={styles.sectionTitle}>Owner Details</Text>
                        <TextInput style={styles.input} placeholder="Full Name" placeholderTextColor="#999" value={name} onChangeText={setName} />
                        <TextInput style={styles.input} placeholder="Email" placeholderTextColor="#999" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
                        <TextInput style={styles.input} placeholder="Phone Number" placeholderTextColor="#999" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                        <TextInput style={styles.input} placeholder="Password" placeholderTextColor="#999" secureTextEntry value={password} onChangeText={setPassword} />

                        <Text style={styles.sectionTitle}>Restaurant Details</Text>
                        <TextInput style={styles.input} placeholder="Restaurant Name" placeholderTextColor="#999" value={restaurantName} onChangeText={setRestaurantName} />
                        <TextInput style={styles.input} placeholder="Restaurant Address" placeholderTextColor="#999" value={restaurantAddress} onChangeText={setRestaurantAddress} />

                        <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={isLoading}>
                            {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Register</Text>}
                        </TouchableOpacity>

                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.loginLink}>
                            <Text style={styles.loginText}>Already have an account? Login</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    rowContainer: { flexDirection: 'row', justifyContent: 'space-evenly', alignItems: 'center' },
    leftPane: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
    rightPane: { flex: 1, width: '100%' },
    scrollContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    image3d: { width: 450, height: 450, borderRadius: 20, marginBottom: 30, resizeMode: 'cover', borderWidth: 2, borderColor: 'rgba(0,198,255,0.3)' },
    brandingTitle: { fontSize: 36, fontWeight: 'bold', color: '#fff', textAlign: 'center' },
    brandingSubtitle: { fontSize: 18, color: '#aaa', textAlign: 'center', marginTop: 10, maxWidth: 400 },
    card: { width: '100%', maxWidth: 500, backgroundColor: 'rgba(255,255,255,0.1)', padding: 30, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
    title: { fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'center' },
    subtitle: { fontSize: 16, color: '#00c6ff', textAlign: 'center', marginBottom: 20 },
    sectionTitle: { color: '#00c6ff', fontSize: 14, fontWeight: 'bold', marginBottom: 10, marginTop: 10 },
    input: { backgroundColor: 'rgba(255,255,255,0.9)', padding: 12, borderRadius: 10, marginBottom: 12, fontSize: 16 },
    button: { backgroundColor: '#00c6ff', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 15 },
    buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    loginLink: { marginTop: 20, alignItems: 'center' },
    loginText: { color: '#00c6ff', fontSize: 14 }
});

export default RegisterScreen;
