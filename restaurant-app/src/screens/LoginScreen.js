import React, { useState, useContext, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, useWindowDimensions, Animated, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { AuthContext } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

const LoginScreen = () => {
    const [email, setEmail] = useState('owner@pizzahut.com');
    const [password, setPassword] = useState('password123');
    const { login, isLoading, registerOwner } = useContext(AuthContext);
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

    const handleLogin = async () => {
        try {
            await login(email, password);
        } catch (e) {
            Alert.alert('Login Failed', 'Please check your credentials or network connection.');
        }
    };

    const handleRegister = async (regName, regEmail, regPassword, regPhone, regGender, regRestaurantName, regRestaurantAddress) => {
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                return Alert.alert('Permission Denied', 'We need your location to register the restaurant!');
            }
            let loc = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = loc.coords;

            await registerOwner(regName, regEmail, regPassword, regPhone, regGender, regRestaurantName, regRestaurantAddress, latitude, longitude);
        } catch (e) {
            Alert.alert('Error', 'Registration failed. Please make sure location services are enabled.');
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
                    <Text style={styles.brandingTitle}>Zyvo for Partners</Text>
                    <Text style={styles.brandingSubtitle}>Manage your restaurant, update menus, and grow your business.</Text>
                </View>
            )}

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.rightPane}>
                <View style={styles.card}>
                    <Text style={styles.title}>Welcome Back</Text>
                    <Text style={styles.subtitle}>Restaurant Dashboard</Text>
                    
                    <TextInput 
                        style={styles.input} 
                        placeholder="Email" 
                        placeholderTextColor="#999" 
                        value={email} 
                        onChangeText={setEmail} 
                        autoCapitalize="none"
                    />
                    <TextInput 
                        style={styles.input} 
                        placeholder="Password" 
                        placeholderTextColor="#999" 
                        secureTextEntry 
                        value={password} 
                        onChangeText={setPassword} 
                    />

                    <TouchableOpacity 
                        style={styles.button} 
                        onPress={handleLogin}
                        disabled={isLoading}
                    >
                        {isLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Login</Text>}
                    </TouchableOpacity>

                    <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.registerLink}>
                        <Text style={styles.registerText}>Don't have an account? Register here</Text>
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    rowContainer: { flexDirection: 'row', justifyContent: 'space-evenly' },
    leftPane: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
    rightPane: { flex: 1, alignItems: 'center', justifyContent: 'center', width: '100%' },
    image3d: { width: 450, height: 450, borderRadius: 20, marginBottom: 30, resizeMode: 'cover', borderWidth: 2, borderColor: 'rgba(0,198,255,0.3)' },
    brandingTitle: { fontSize: 36, fontWeight: 'bold', color: '#fff', textAlign: 'center' },
    brandingSubtitle: { fontSize: 18, color: '#aaa', textAlign: 'center', marginTop: 10, maxWidth: 400 },
    card: { width: '100%', maxWidth: 400, backgroundColor: 'rgba(255,255,255,0.1)', padding: 30, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
    title: { fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'center' },
    subtitle: { fontSize: 16, color: '#00c6ff', textAlign: 'center', marginBottom: 30 },
    input: { backgroundColor: 'rgba(255,255,255,0.9)', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16 },
    button: { backgroundColor: '#00c6ff', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
    buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    registerLink: { marginTop: 20, alignItems: 'center' },
    registerText: { color: '#00c6ff', fontSize: 14 }
});

export default LoginScreen;
