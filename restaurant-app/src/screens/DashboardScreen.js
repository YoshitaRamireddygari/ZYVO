import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Switch, TextInput, Alert, Modal, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AuthContext } from '../context/AuthContext';
import axios from '../api/axiosConfig';

import * as ImagePicker from 'expo-image-picker';

const DashboardScreen = ({ navigation, route }) => {
    const { logout, userInfo } = useContext(AuthContext);
    const [restaurant, setRestaurant] = useState(null);
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);

    // Modal States
    const [showRestModal, setShowRestModal] = useState(false);
    const [editRestName, setEditRestName] = useState('');
    const [editRestAddress, setEditRestAddress] = useState('');
    const [editRestImage, setEditRestImage] = useState('');

    const [showAddMenuModal, setShowAddMenuModal] = useState(false);
    const [newMenuName, setNewMenuName] = useState('');
    const [newMenuPrice, setNewMenuPrice] = useState('');
    const [newMenuImage, setNewMenuImage] = useState('');

    const pickImage = async (setImageUrl) => {
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
            base64: true
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            if (Platform.OS === 'web') {
                // On Web, Expo Image Picker returns a blob URI. 
                // We must convert the blob to Base64 so it persists in the database across refreshes.
                try {
                    const res = await fetch(asset.uri);
                    const blob = await res.blob();
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        setImageUrl(reader.result); // Base64 data URI
                    };
                    reader.readAsDataURL(blob);
                } catch (e) {
                    console.error("Failed to convert image to base64", e);
                }
            } else {
                // On Mobile, base64 is provided directly
                const base64Img = `data:image/jpeg;base64,${asset.base64}`;
                setImageUrl(base64Img);
            }
        }
    };

    const [editRestLocation, setEditRestLocation] = useState(null);

    const loadData = async () => {
        try {
            const resRest = await axios.get('/restaurants/my-restaurant');
            setRestaurant(resRest.data);
            setEditRestName(resRest.data.name);
            setEditRestAddress(resRest.data.address);
            setEditRestImage(resRest.data.imageUrl || '');
            setEditRestLocation(resRest.data.location && resRest.data.location.length === 2 ? resRest.data.location : null);
            
            const resFoods = await axios.get(`/foods/${resRest.data.id}`);
            setFoods(resFoods.data);
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Could not load restaurant data.');
        } finally {
            setLoading(false);
        }
    };

    // Watch for location coming back from map picker
    useEffect(() => {
        if (route.params?.pickedLocation) {
            setEditRestLocation([route.params.pickedLocation.longitude, route.params.pickedLocation.latitude]);
            setShowRestModal(true);
        }
    }, [route.params?.pickedLocation]);

    useEffect(() => {
        loadData();
    }, []);

    // --- RESTAURANT CRUD ---
    const handleUpdateRestaurant = async () => {
        try {
            const payload = {
                name: editRestName,
                address: editRestAddress,
                imageUrl: editRestImage
            };
            if (editRestLocation) {
                payload.location = editRestLocation;
            }

            const res = await axios.put('/restaurants/my-restaurant', payload);
            setRestaurant(res.data);
            setShowRestModal(false);
            Alert.alert('Success', 'Restaurant updated successfully!');
        } catch (e) {
            Alert.alert('Error', 'Failed to update restaurant details.');
        }
    };

    // --- FOOD CRUD ---
    const handleAddFood = async () => {
        if (!newMenuName || !newMenuPrice) return Alert.alert('Error', 'Please enter name and price');
        try {
            const res = await axios.post('/foods', {
                restaurantId: restaurant.id,
                name: newMenuName,
                price: parseFloat(newMenuPrice),
                imageUrl: newMenuImage,
                available: true
            });
            setFoods([...foods, res.data]);
            setShowAddMenuModal(false);
            setNewMenuName('');
            setNewMenuPrice('');
            setNewMenuImage('');
            Alert.alert('Success', 'Menu item added!');
        } catch (e) {
            Alert.alert('Error', 'Failed to add menu item.');
        }
    };

    const handleDeleteFood = (foodId) => {
        Alert.alert('Confirm', 'Are you sure you want to delete this item?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: async () => {
                try {
                    await axios.delete(`/foods/${foodId}`);
                    setFoods(foods.filter(f => f.id !== foodId));
                } catch (e) {
                    Alert.alert('Error', 'Failed to delete item.');
                }
            }}
        ]);
    };

    const toggleAvailability = async (food) => {
        try {
            const updated = { ...food, available: !food.available };
            await axios.put(`/foods/${food.id}`, updated);
            setFoods(foods.map(f => f.id === food.id ? updated : f));
        } catch (err) {
            Alert.alert('Error', 'Failed to update availability.');
        }
    };

    const updateFoodDetails = async (food, newName, newPrice, newImageUrl) => {
        const parsedPrice = parseFloat(newPrice);
        if (isNaN(parsedPrice) || parsedPrice <= 0 || !newName) {
            Alert.alert('Error', 'Please provide a valid name and price.');
            return;
        }
        
        try {
            const updated = { ...food, name: newName, price: parsedPrice, imageUrl: newImageUrl };
            delete updated._tempName;
            delete updated._tempPrice;
            delete updated._isDirty;
            
            await axios.put(`/foods/${food.id}`, updated);
            setFoods(currentFoods => currentFoods.map(f => f.id === food.id ? updated : f));
            Alert.alert('Saved', 'Details updated successfully!');
        } catch (err) {
            Alert.alert('Error', 'Failed to update item.');
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center' }]}>
                <ActivityIndicator size="large" color="#00c6ff" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#141E30', '#243B55']} style={styles.header}>
                <View style={styles.innerHeader}>
                    <View style={{flexDirection: 'row', alignItems: 'center'}}>
                        <Text style={styles.headerTitle}>{restaurant?.name || 'My Restaurant'}</Text>
                        <TouchableOpacity onPress={() => setShowRestModal(true)} style={styles.editBtn}>
                            <Text style={styles.editBtnText}>Edit</Text>
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                        <Text style={styles.logoutText}>Logout</Text>
                    </TouchableOpacity>
                </View>
            </LinearGradient>
            
            <View style={styles.centerWrapper}>
                <ScrollView style={styles.content}>
                    <View style={styles.menuHeaderContainer}>
                        <Text style={styles.sectionTitle}>Menu Management</Text>
                        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddMenuModal(true)}>
                            <Text style={styles.addBtnText}>+ Add Item</Text>
                        </TouchableOpacity>
                    </View>
                    
                    {foods.map(food => (
                        <View key={food.id} style={styles.foodCard}>
                            <View style={styles.foodHeader}>
                                {food.imageUrl ? (
                                    <View style={{marginRight: 15}}>
                                        <View style={{width: 60, height: 60, borderRadius: 10, overflow: 'hidden', backgroundColor: '#eee'}}>
                                            <img src={food.imageUrl} alt={food.name} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                                        </View>
                                    </View>
                                ) : (
                                    <View style={{width: 60, height: 60, borderRadius: 10, backgroundColor: '#eee', marginRight: 15, justifyContent: 'center', alignItems: 'center'}}>
                                        <Text style={{color: '#999', fontSize: 10}}>No Image</Text>
                                    </View>
                                )}
                                <View style={{flex: 1}}>
                                    <TextInput 
                                        style={styles.foodNameInput} 
                                        value={food._tempName !== undefined ? food._tempName : food.name}
                                        onChangeText={(text) => setFoods(foods.map(f => f.id === food.id ? {...f, _tempName: text, _isDirty: true} : f))}
                                    />
                                    <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 5}}>
                                        <TouchableOpacity 
                                            style={styles.updateImageBtn}
                                            onPress={() => pickImage((base64) => updateFoodDetails(food, food._tempName !== undefined ? food._tempName : food.name, food._tempPrice !== undefined ? food._tempPrice : food.price, base64))}
                                        >
                                            <Text style={styles.updateImageText}>Change Image</Text>
                                        </TouchableOpacity>
                                        
                                        {food._isDirty && (
                                            <TouchableOpacity 
                                                style={[styles.updateImageBtn, {backgroundColor: '#00c6ff', marginLeft: 10}]}
                                                onPress={() => updateFoodDetails(food, food._tempName !== undefined ? food._tempName : food.name, food._tempPrice !== undefined ? food._tempPrice : food.price, food.imageUrl)}
                                            >
                                                <Text style={[styles.updateImageText, {color: '#fff'}]}>Save Details</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                </View>
                                <View style={styles.actionRow}>
                                    <View style={styles.switchContainer}>
                                        <Text style={styles.switchLabel}>{food.available ? 'In Stock' : 'Out of Stock'}</Text>
                                        <Switch
                                            value={food.available}
                                            onValueChange={() => toggleAvailability(food)}
                                            trackColor={{ false: '#767577', true: '#00b09b' }}
                                        />
                                    </View>
                                    <TouchableOpacity onPress={() => handleDeleteFood(food.id)} style={styles.deleteBtn}>
                                        <Text style={styles.deleteText}>Delete</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                            
                            <View style={styles.priceContainer}>
                                <Text style={styles.priceLabel}>Price: ₹</Text>
                                <TextInput 
                                    style={styles.priceInput}
                                    value={food._tempPrice !== undefined ? String(food._tempPrice) : String(food.price)}
                                    keyboardType="numeric"
                                    onChangeText={(text) => setFoods(foods.map(f => f.id === food.id ? {...f, _tempPrice: text, _isDirty: true} : f))}
                                />
                            </View>
                        </View>
                    ))}
                </ScrollView>
            </View>

            {/* Edit Restaurant Modal */}
            <Modal visible={showRestModal} transparent animationType="slide">
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Edit Restaurant</Text>
                        
                        {editRestImage ? (
                            <View style={{alignItems: 'center', marginBottom: 15}}>
                                <img src={editRestImage} style={{width: 100, height: 100, borderRadius: 50, objectFit: 'cover', marginBottom: 10}} />
                                <TouchableOpacity onPress={() => pickImage(setEditRestImage)}>
                                    <Text style={{color: '#00c6ff', fontWeight: 'bold'}}>Change Photo</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity style={styles.pickImageBtn} onPress={() => pickImage(setEditRestImage)}>
                                <Text style={styles.pickImageText}>Add Restaurant Photo</Text>
                            </TouchableOpacity>
                        )}

                        <TextInput style={styles.input} placeholder="Restaurant Name" value={editRestName} onChangeText={setEditRestName} />
                        <TextInput style={styles.input} placeholder="Address" value={editRestAddress} onChangeText={setEditRestAddress} />
                        
                        <TouchableOpacity 
                            style={styles.pickImageBtn} 
                            onPress={() => {
                                setShowRestModal(false);
                                navigation.navigate('LocationPicker', { 
                                    currentLat: editRestLocation ? editRestLocation[1] : null,
                                    currentLng: editRestLocation ? editRestLocation[0] : null
                                });
                            }}
                        >
                            <Text style={styles.pickImageText}>{editRestLocation ? `📍 Location Set (${editRestLocation[1].toFixed(4)}, ${editRestLocation[0].toFixed(4)})` : '📍 Set Exact Map Location'}</Text>
                        </TouchableOpacity>

                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowRestModal(false)}>
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={handleUpdateRestaurant}>
                                <Text style={styles.saveText}>Save</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>

            {/* Add Menu Item Modal */}
            <Modal visible={showAddMenuModal} transparent animationType="slide">
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add Menu Item</Text>
                        <TextInput style={styles.input} placeholder="Food Name" value={newMenuName} onChangeText={setNewMenuName} />
                        <TextInput style={styles.input} placeholder="Price (₹)" keyboardType="numeric" value={newMenuPrice} onChangeText={setNewMenuPrice} />
                        
                        <TouchableOpacity style={styles.pickImageBtn} onPress={() => pickImage(setNewMenuImage)}>
                            <Text style={styles.pickImageText}>{newMenuImage ? 'Image Selected (Tap to change)' : 'Pick Image from Device'}</Text>
                        </TouchableOpacity>

                        <View style={styles.modalActions}>
                            <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAddMenuModal(false)}>
                                <Text style={styles.cancelText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.saveBtn} onPress={handleAddFood}>
                                <Text style={styles.saveText}>Add</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </KeyboardAvoidingView>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f0f2f5' },
    header: { padding: 25, paddingTop: 60, borderBottomLeftRadius: 30, borderBottomRightRadius: 30, alignItems: 'center' },
    innerHeader: { width: '100%', maxWidth: 800, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
    editBtn: { marginLeft: 15, backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 15 },
    editBtnText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    logoutBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
    logoutText: { color: '#fff', fontWeight: 'bold' },
    centerWrapper: { flex: 1, alignItems: 'center' },
    content: { width: '100%', maxWidth: 800, padding: 20 },
    menuHeaderContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    sectionTitle: { fontSize: 22, fontWeight: 'bold', color: '#333' },
    addBtn: { backgroundColor: '#00c6ff', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20 },
    addBtnText: { color: '#fff', fontWeight: 'bold' },
    foodCard: { backgroundColor: '#fff', padding: 20, borderRadius: 15, marginBottom: 15, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 3 },
    foodHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
    foodNameInput: { fontSize: 18, fontWeight: 'bold', color: '#222', flex: 1, borderBottomWidth: 1, borderBottomColor: '#eee', marginRight: 10, paddingVertical: 5 },
    updateImageBtn: { backgroundColor: '#f0f0f0', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 5, alignSelf: 'flex-start', marginTop: 5 },
    updateImageText: { fontSize: 12, color: '#00c6ff', fontWeight: 'bold' },
    actionRow: { flexDirection: 'row', alignItems: 'center' },
    switchContainer: { alignItems: 'flex-end', marginRight: 15 },
    switchLabel: { fontSize: 12, color: '#666', marginBottom: 5 },
    deleteBtn: { backgroundColor: '#ff4d4d', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
    deleteText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
    priceContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9f9f9', padding: 10, borderRadius: 10 },
    priceLabel: { fontSize: 16, color: '#444', fontWeight: '500' },
    priceInput: { flex: 1, fontSize: 16, fontWeight: 'bold', color: '#00c6ff', padding: 5, marginLeft: 5 },
    
    // Modal Styles
    modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 20 },
    modalContent: { width: '100%', maxWidth: 400, backgroundColor: '#fff', borderRadius: 20, padding: 25, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 },
    modalTitle: { fontSize: 22, fontWeight: 'bold', color: '#333', marginBottom: 20, textAlign: 'center' },
    input: { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 10, marginBottom: 15, fontSize: 16, borderWidth: 1, borderColor: '#eee' },
    pickImageBtn: { backgroundColor: '#e0fbfc', padding: 15, borderRadius: 10, marginBottom: 15, alignItems: 'center', borderWidth: 1, borderColor: '#00c6ff', borderStyle: 'dashed' },
    pickImageText: { color: '#00c6ff', fontSize: 16, fontWeight: 'bold' },
    modalActions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
    cancelBtn: { flex: 1, backgroundColor: '#ccc', padding: 15, borderRadius: 10, alignItems: 'center', marginRight: 10 },
    cancelText: { color: '#333', fontSize: 16, fontWeight: 'bold' },
    saveBtn: { flex: 1, backgroundColor: '#00c6ff', padding: 15, borderRadius: 10, alignItems: 'center' },
    saveText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});

export default DashboardScreen;
