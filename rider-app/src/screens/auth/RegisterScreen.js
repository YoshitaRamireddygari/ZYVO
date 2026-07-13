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
  
  // KYC and Vehicle details
  const [panCard, setPanCard] = useState('');
  const [aadharNumber, setAadharNumber] = useState('');
  const [drivingLicence, setDrivingLicence] = useState('');
  const [bikeName, setBikeName] = useState('');
  const [numberPlate, setNumberPlate] = useState('');
  
  const [step, setStep] = useState(1);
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

  const handleNext = () => {
    setErrorMsg('');
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    
    if (!username || !email || !password || !phone || !gender) {
      setErrorMsg('Please fill in all basic details.');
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
    
    setStep(2);
  };

  const handleRegister = async () => {
    setErrorMsg('');
    if (!panCard || !aadharNumber || !drivingLicence || !bikeName || !numberPlate) {
      setErrorMsg('Please fill in all KYC & Vehicle fields.');
      return;
    }
    
    // PAN Card Validation: 5 Letters, 4 Digits, 1 Letter
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    if (!panRegex.test(panCard.toUpperCase().replace(/\s/g, ''))) {
      setErrorMsg('Invalid PAN Card format. (e.g., ABCDE1234F)');
      return;
    }

    // Aadhar Validation: Exactly 12 digits
    const aadharRegex = /^\d{12}$/;
    if (!aadharRegex.test(aadharNumber.replace(/\s/g, ''))) {
      setErrorMsg('Invalid Aadhar Number. Must be exactly 12 digits.');
      return;
    }

    // Indian Number Plate Validation (lenient with spaces)
    // e.g., MH12AB1234 or MH 12 AB 1234
    const plateRegex = /^[A-Z]{2}\s?[0-9]{1,2}\s?[A-Z]{1,2}\s?[0-9]{4}$/i;
    if (!plateRegex.test(numberPlate.trim())) {
      setErrorMsg('Invalid Number Plate format. (e.g., MH 12 AB 1234)');
      return;
    }
    
    if (!plateRegex.test(numberPlate.trim())) {
      setErrorMsg('Invalid Number Plate format. (e.g., MH 12 AB 1234)');
      return;
    }

    try {
      await register(username, email, password, phone, gender, 'RIDER', 
                     panCard.toUpperCase().replace(/\s/g, ''), 
                     aadharNumber.replace(/\s/g, ''), 
                     drivingLicence.toUpperCase(), 
                     bikeName, 
                     numberPlate.toUpperCase());
    } catch (e) {
      setErrorMsg('Registration Failed: ' + (e.response?.data || 'Server error.'));
    }
  };

  return (
    <LinearGradient colors={['#1a2a6c', '#11998e', '#38ef7d']} style={styles.container}>
      <ScrollView contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}>
        <Animated.View style={[styles.glassCard, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <Text style={styles.title}>Drive ZYVO</Text>

          {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

          {step === 1 ? (
            <>
              <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Full Name" value={username} onChangeText={setUsername} />
              <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" />
              <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
              
              <Text style={styles.sectionTitleSmall}>Gender</Text>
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
              
              <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Secure Password" value={password} onChangeText={setPassword} secureTextEntry />
              
              <TouchableOpacity style={styles.button} onPress={handleNext}>
                <LinearGradient colors={['#00b09b', '#96c93d']} style={styles.gradientBtn} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                  <Text style={styles.buttonText}>Next</Text>
                </LinearGradient>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>KYC & Vehicle Details</Text>
              <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="PAN Card Number" value={panCard} onChangeText={setPanCard} autoCapitalize="characters" />
              <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Aadhar Number" value={aadharNumber} onChangeText={setAadharNumber} keyboardType="numeric" />
              <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Driving Licence Number" value={drivingLicence} onChangeText={setDrivingLicence} autoCapitalize="characters" />
              <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Bike Name (e.g., Honda Activa)" value={bikeName} onChangeText={setBikeName} />
              <TextInput style={styles.input} placeholderTextColor="#ccc" placeholder="Number Plate (e.g., MH 12 AB 1234)" value={numberPlate} onChangeText={setNumberPlate} autoCapitalize="characters" />
              
              <View style={{flexDirection: 'row', justifyContent: 'space-between', marginTop: 10}}>
                <TouchableOpacity style={[styles.button, {flex: 1, marginRight: 10}]} onPress={() => setStep(1)}>
                  <LinearGradient colors={['#7f8c8d', '#95a5a6']} style={styles.gradientBtn} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                    <Text style={styles.buttonText}>Back</Text>
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.button, {flex: 2}]} onPress={handleRegister}>
                  <LinearGradient colors={['#00b09b', '#96c93d']} style={styles.gradientBtn} start={{x: 0, y: 0}} end={{x: 1, y: 0}}>
                    <Text style={styles.buttonText}>Create Account</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </>
          )}
          
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Already a partner? <Text style={styles.linkBold}>Login</Text></Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  glassCard: { backgroundColor: 'rgba(255, 255, 255, 0.15)', padding: 30, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.3)', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 10 },
  title: { fontSize: 32, fontWeight: '900', color: '#fff', textAlign: 'center', letterSpacing: 2, marginBottom: 25 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#e0fbfc', marginTop: 10, marginBottom: 15, textDecorationLine: 'underline' },
  errorText: { color: '#ff4d4d', textAlign: 'center', marginBottom: 20, fontWeight: 'bold', backgroundColor: 'rgba(255, 0, 0, 0.2)', padding: 10, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255, 0, 0, 0.4)' },
  input: { backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#fff', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.2)', fontSize: 16 },
  button: { marginTop: 10, borderRadius: 12, overflow: 'hidden', shadowColor: '#00b09b', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 5 },
  gradientBtn: { padding: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 1 },
  link: { color: '#e0fbfc', textAlign: 'center', marginTop: 25, fontSize: 14 },
  linkBold: { color: '#fff', fontWeight: 'bold', textDecorationLine: 'underline' },
  sectionTitleSmall: { color: '#ccc', fontSize: 14, marginBottom: 10, marginLeft: 5 },
  radioContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  radioBtn: { flexDirection: 'row', alignItems: 'center' },
  radioOuter: { height: 20, width: 20, borderRadius: 10, borderWidth: 2, borderColor: '#00b09b', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  radioInner: { height: 10, width: 10, borderRadius: 5, backgroundColor: '#00b09b' },
  radioText: { color: '#fff', fontSize: 16 }
});

export default RegisterScreen;
