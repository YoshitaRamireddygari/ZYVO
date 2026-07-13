import React, { useEffect, useState } from 'react';
import axios from '../api/axiosConfig';
import Table from '../components/Table';
import Card from '../components/Card';
import './Dashboard.css';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await axios.get('/admin/users');
                // Format the user data for the Table component
                const formattedUsers = res.data.map(u => ({
                    id: u.id.substring(0, 8),
                    name: u.name,
                    email: u.email,
                    role: u.role
                }));
                setUsers(formattedUsers);
            } catch (err) {
                console.error("Failed to fetch users", err);
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    if (loading) return <div style={{ padding: '2rem' }}>Loading Users...</div>;

    const customers = users.filter(u => u.role === 'CUSTOMER').length;
    const owners = users.filter(u => u.role === 'RESTAURANT_OWNER').length;
    const riders = users.filter(u => u.role === 'RIDER').length;

    return (
        <div className="fade-in">
            <div className="dashboard-header">
                <h1 className="dashboard-title">Users</h1>
                <p className="dashboard-subtitle">Manage all registered platform users.</p>
            </div>

            <div className="stats-grid">
                <Card title="Total Users" value={users.length} />
                <Card title="Customers" value={customers} />
                <Card title="Restaurant Owners" value={owners} />
                <Card title="Riders" value={riders} />
            </div>

            <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)', marginTop: '2rem' }}>
                <h3 className="section-title" style={{ fontSize: '1.1rem' }}>All Registered Users</h3>
                <Table 
                    columns={['ID', 'Name', 'Email', 'Role']} 
                    data={users} 
                />
            </div>
        </div>
    );
};

export default Users;
