import React, { useContext, useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated, Easing, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../../context/AuthContext';

const RegisterScreen = ({ navigation }) => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const { register } = useContext(AuthContext);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 800, easing: Easing.out(Easing.exp), useNativeDriver: true })
    ]).start();
  }, []);

  const handleRegister = async () => {
    setErrorMsg('');
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    
    if (!username || !email || !password || !phone || !gender) {
      setErrorMsg('Please fill in all fields.');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(phone)) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }
    
    if (!passwordRegex.test(password)) {
      setErrorMsg('Password must be at least 8 chars, contain 1 uppercase, 1 number, and 1 special character.');
      return;
    }

    try {
      await register(username, email, password, phone, gender, 'CUSTOMER');
    } catch (e) {
      setErrorMsg('Registration Failed: ' + (e.response?.data || 'Server error.'));
    }
  };

  return (
    <LinearGradient colors={['#0f2027', '#203a43', '#2c5364']} style={styles.container}>
      <ScrollView contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}>
        <Animated.View style={[styles.glassCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{position: 'absolute', top: 20, left: 20, zIndex: 10}}>
            <Text style={{fontSize: 24, color: '#fff'}}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Join ZYVO</Text>

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          <TextInput style={styles.input} placeholderTextColor="#aaa" placeholder="Full Name" value={username} onChangeText={setUsername} />
          <TextInput style={styles.input} placeholderTextColor="#aaa" placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
          <TextInput style={styles.input} placeholderTextColor="#aaa" placeholder="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
          
          <Text style={styles.sectionTitle}>Gender</Text>
          <View style={styles.radioContainer}>
            {['Male', 'Female', 'Other'].map((g) => (
              <TouchableOpacity key={g} style={styles.radioBtn} onPress={() => setGender(g)}>
                <View style={styles.radioOuter}>
                  {gender === g && <View style={styles.radioInner} />}
                </View>
                <Text style={styles.radioText}>{g}</Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <TextInput style={styles.input} placeholderTextColor="#aaa" placeholder="Secure Password" value={password} onChangeText={setPassword} secureTextEntry />
          
          <TouchableOpacity style={styles.button} onPress={handleRegister}>
            <LinearGradient colors={['#00c6ff', '#0072ff']} style={styles.gradientBtn} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
              <Text style={styles.buttonText}>Create Account</Text>
            </LinearGradient>
          </TouchableOpacity>
          
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Already have an account? <Text style={styles.linkBold}>Login</Text></Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  glassCard: { backgroundColor: 'rgba(255, 255, 255, 0.1)', padding: 30, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 },
  title: { fontSize: 32, fontWeight: '900', color: '#fff', textAlign: 'center', letterSpacing: 2, marginBottom: 25 },
  errorText: { color: '#ff4d4d', textAlign: 'center', marginBottom: 20, fontWeight: 'bold', backgroundColor: 'rgba(255, 0, 0, 0.1)', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255, 0, 0, 0.3)' },
  input: { backgroundColor: 'rgba(255, 255, 255, 0.05)', color: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', fontSize: 16 },
  button: { marginTop: 10, borderRadius: 12, overflow: 'hidden', shadowColor: '#00c6ff', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 },
  gradientBtn: { padding: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
  link: { color: '#bbb', textAlign: 'center', marginTop: 25, fontSize: 14 },
  linkBold: { color: '#00c6ff', fontWeight: 'bold' },
  sectionTitle: { color: '#aaa', fontSize: 14, marginBottom: 10, marginLeft: 5 },
  radioContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  radioBtn: { flexDirection: 'row', alignItems: 'center' },
  radioOuter: { height: 20, width: 20, borderRadius: 10, borderWidth: 2, borderColor: '#00c6ff', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  radioInner: { height: 10, width: 10, borderRadius: 5, backgroundColor: '#00c6ff' },
  radioText: { color: '#fff', fontSize: 16 }
});

export default RegisterScreen;
