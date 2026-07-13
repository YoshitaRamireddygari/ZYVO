import axios from './axiosConfig';

export const getRestaurants = () => {
    return axios.get('/restaurants');
};

export const placeOrder = (restaurantId, items, totalAmount, deliveryAddress, deliveryLocation) => {
    return axios.post('/orders', { restaurantId, items, totalAmount, deliveryAddress, deliveryLocation });
};

export const getCustomerOrders = () => {
    return axios.get('/orders/user');
};

// Rider specific
export const getRiderOrders = () => {
    return axios.get('/rider/orders');
};

export const acceptOrder = (orderId) => {
    return axios.put(`/order/${orderId}/accept`);
};
