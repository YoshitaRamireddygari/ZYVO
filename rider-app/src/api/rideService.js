import axios from './axiosConfig';

export const matchRide = (pickup, destination) => {
    return axios.post('/rides/match', { pickup, destination });
};

export const bookRide = (riderId, fare, pickup, destination) => {
    return axios.post('/rides/book', { riderId, fare, pickup, destination });
};

export const getRideHistory = () => {
    return axios.get('/rides/history');
};
