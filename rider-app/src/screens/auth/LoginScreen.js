import React, { useContext, useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../../context/AuthContext';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { login } = useContext(AuthContext);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, easing: Easing.out(Easing.exp), useNativeDriver: true })
    ]).start();
  }, []);

  const handleLogin = async () => {
    setErrorMsg('');
    if (!email || !password) {
      setErrorMsg('Please enter both email and password.');
      return;
    }
    try {
      await login(email, password);
    } catch (e) {
      if (e.response && (e.response.status === 403 || e.response.status === 401)) {
        setErrorMsg('Account Not Found: Please register first before logging in.');
      } else {
        setErrorMsg('Login Failed: Invalid credentials or server error.');
      }
    }
  };

  return (
    <LinearGradient colors={['#1a2a6c', '#11998e', '#38ef7d']} style={styles.container}>
      <Animated.View style={[styles.glassCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
        <Text style={styles.title}>ZYVO</Text>
        <Text style={styles.subtitle}>Rider Partner Login</Text>

        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
        <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <LinearGradient colors={['#00b09b', '#96c93d']} style={styles.gradientBtn} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
            <Text style={styles.buttonText}>Login</Text>
          </LinearGradient>
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={styles.link}>Don't have an account? <Text style={styles.linkBold}>Sign Up</Text></Text>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  glassCard: { backgroundColor: 'rgba(255, 255, 255, 0.15)', padding: 30, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.3)', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 },
  title: { fontSize: 42, fontWeight: '900', color: '#fff', textAlign: 'center', letterSpacing: 4, marginBottom: 5 },
  subtitle: { fontSize: 16, color: '#e0fbfc', textAlign: 'center', marginBottom: 30, fontWeight: '600' },
  errorText: { color: '#ff4d4d', textAlign: 'center', marginBottom: 20, fontWeight: 'bold', backgroundColor: 'rgba(255, 0, 0, 0.2)', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255, 0, 0, 0.4)' },
  input: { backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)', fontSize: 16 },
  button: { marginTop: 10, borderRadius: 12, overflow: 'hidden', shadowColor: '#00b09b', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 },
  gradientBtn: { padding: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
  link: { color: '#e0fbfc', textAlign: 'center', marginTop: 25, fontSize: 14 },
  linkBold: { color: '#fff', fontWeight: 'bold', textDecorationLine: 'underline' }
});

export default LoginScreen;
