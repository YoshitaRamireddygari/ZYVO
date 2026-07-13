import React, { useEffect, useState } from 'react';
import axios from '../api/axiosConfig';
import Table from '../components/Table';
import Card from '../components/Card';
import './Dashboard.css';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await axios.get('/orders');
                const formattedOrders = res.data.map(o => ({
                    id: o.id.substring(0, 8),
                    status: o.status,
                    total: `₹${o.totalAmount}`,
                    items: o.items.length > 0 ? o.items.map(i => i.name).join(', ') : 'No items',
                    address: o.deliveryAddress || 'Unknown'
                }));
                setOrders(formattedOrders.reverse()); // Newest first
            } catch (err) {
                console.error("Failed to fetch orders", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    if (loading) return <div style={{ padding: '2rem' }}>Loading Orders...</div>;

    const pendingCount = orders.filter(o => o.status === 'PENDING').length;

    return (
        <div className="fade-in">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Orders</h1>
                <p className="dashboard-subtitle">Manage all incoming customer orders.</p>
            </div>

            <div className="stats-grid">
                <Card title="Total Orders" value={orders.length} />
                <Card title="Pending Orders" value={pendingCount} />
            </div>

            <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', marginTop: '2rem' }}>
                <h3 className="section-title" style={{ fontSize: '1.1rem' }}>Order History</h3>
                <Table 
                    columns={['Order ID', 'Status', 'Total', 'Items', 'Address']} 
                    data={orders} 
                />
            </div>
        </div>
    );
};

export default Orders;
