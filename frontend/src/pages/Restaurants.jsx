import React, { useEffect, useState } from 'react';
import axios from '../api/axiosConfig';
import Table from '../components/Table';
import Card from '../components/Card';
import './Dashboard.css';

const Restaurants = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRestaurants = async () => {
            try {
                const res = await axios.get('/restaurants');
                // Format the restaurant data for the Table component
                const formattedRestaurants = res.data.map(r => ({
                    id: r.id.substring(0, 8),
                    name: r.name,
                    address: r.address,
                    rating: r.rating ? `${r.rating} / 5.0` : 'New'
                }));
                setRestaurants(formattedRestaurants);
            } catch (err) {
                console.error("Failed to fetch restaurants", err);
            } finally {
                setLoading(false);
            }
        };
        fetchRestaurants();
    }, []);

    if (loading) return <div style={{ padding: '2rem' }}>Loading Restaurants...</div>;

    return (
        <div className="fade-in">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Restaurants</h1>
                <p className="dashboard-subtitle">Manage all partnered restaurants.</p>
            </div>

            <div className="stats-grid">
                <Card title="Active Restaurants" value={restaurants.length} />
            </div>

            <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', marginTop: '2rem' }}>
                <h3 className="section-title" style={{ fontSize: '1.1rem' }}>All Restaurants</h3>
                <Table 
                    columns={['ID', 'Name', 'Address', 'Rating']} 
                    data={restaurants} 
                />
            </div>
        </div>
    );
};

export default Restaurants;
