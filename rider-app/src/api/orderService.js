import axios from './axiosConfig';

export const getRestaurants = () => {
    return axios.get('/restaurants');
};

export const placeOrder = (restaurantId, items, totalAmount) => {
    return axios.post('/orders', { restaurantId, items, totalAmount });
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
