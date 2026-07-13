import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from '../api/axiosConfig';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [userToken, setUserToken] = useState(null);
    const [userInfo, setUserInfo] = useState(null);

    const login = async (email, password) => {
        setIsLoading(true);
        try {
            const res = await axios.post('/auth/login', { email, password });
            const { token, id, role, name, email: emailResponse } = res.data;
            setUserInfo({ id, role, email, name });
            setUserToken(token);
            await AsyncStorage.setItem('userToken', token);
            await AsyncStorage.setItem('userInfo', JSON.stringify({ id, role, email, name }));
        } catch (e) {
            console.error('Login error', e);
            throw e;
        } finally {
            setIsLoading(false);
        }
    };

    const register = async (username, email, password, phone, gender, role = 'CUSTOMER') => {
        setIsLoading(true);
        try {
            await axios.post('/auth/register', { name: username, email, password, role, phone, gender });
            await login(email, password);
        } catch (e) {
            console.error('Register error', e);
            throw e;
        } finally {
            setIsLoading(false);
        }
    };

    const registerOwner = async (username, email, password, phone, gender, restaurantName, restaurantAddress, lat, lng) => {
        setIsLoading(true);
        try {
            await axios.post('/auth/register-owner', { 
                name: username, email, password, phone, gender, restaurantName, restaurantAddress, lat, lng 
            });
            await login(email, password);
        } catch (e) {
            console.error('Registration error', e);
            Alert.alert('Registration Failed', e.response?.data?.message || 'Please check your details and try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const logout = async () => {
        setIsLoading(true);
        setUserToken(null);
        setUserInfo(null);
        await AsyncStorage.removeItem('userToken');
        await AsyncStorage.removeItem('userInfo');
        setIsLoading(false);
    };

    const isLoggedIn = async () => {
        try {
            setIsLoading(true);
            let token = await AsyncStorage.getItem('userToken');
            let user = await AsyncStorage.getItem('userInfo');
            if (token) {
                setUserToken(token);
                setUserInfo(JSON.parse(user));
            }
            setIsLoading(false);
        } catch (e) {
            console.log('isLogged in error', e);
        }
    };

    useEffect(() => {
        isLoggedIn();
    }, []);

    return (
        <AuthContext.Provider value={{ login, register, registerOwner, logout, isLoading, userToken, userInfo }}>
            {children}
        </AuthContext.Provider>
    );
};
