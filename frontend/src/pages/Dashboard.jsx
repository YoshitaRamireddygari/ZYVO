import React, { useState, useEffect } from 'react';
import axios from '../api/axiosConfig';
import Card from '../components/Card';
import Table from '../components/Table';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import './Dashboard.css';

const Dashboard = () => {
  const [liveStats, setLiveStats] = useState({ users: [], restaurants: [], orders: [], loading: true });

  useEffect(() => {
      const fetchLiveStats = async () => {
          try {
              const [usersRes, restRes, ordersRes] = await Promise.all([
                  axios.get('/admin/users'),
                  axios.get('/restaurants'),
                  axios.get('/admin/orders')
              ]);
              setLiveStats({ users: usersRes.data, restaurants: restRes.data, orders: ordersRes.data || [], loading: false });
          } catch (err) {
              console.error(err);
              setLiveStats({ users: [], restaurants: [], orders: [], loading: false });
          }
      };
      
      fetchLiveStats();
      const interval = setInterval(fetchLiveStats, 10000); // Live update every 10s
      return () => clearInterval(interval);
  }, []);

  const totalRevenue = liveStats.orders
      .filter(o => o.status === 'DELIVERED')
      .reduce((sum, order) => sum + (order.totalAmount || 0), 0);

  const recentOrders = [...liveStats.orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 5)
      .map(o => ({
          id: `#${o.id.substring(o.id.length - 4)}`,
          customer: o.customerId || 'Customer',
          total: `₹${o.totalAmount}`,
          status: o.status
      }));

  // Mock data for charts
  const revenueData = [
    { name: 'Mon', revenue: 4000 },
    { name: 'Tue', revenue: 3000 },
    { name: 'Wed', revenue: 5000 },
    { name: 'Thu', revenue: 2780 },
    { name: 'Fri', revenue: 6890 },
    { name: 'Sat', revenue: 8390 },
    { name: 'Sun', revenue: 9490 },
  ];

  const orderStats = [
    { name: 'Mon', orders: 120, rides: 45 },
    { name: 'Tue', orders: 98, rides: 30 },
    { name: 'Wed', orders: 150, rides: 60 },
    { name: 'Thu', orders: 85, rides: 25 },
    { name: 'Fri', orders: 200, rides: 80 },
    { name: 'Sat', orders: 320, rides: 140 },
    { name: 'Sun', orders: 350, rides: 160 },
  ];

  const topRestaurants = [
    { name: 'Loading...', sales: 0 }
  ];

  return (
    <div className="fade-in">
      <div className="dashboard-header">
        <h1 className="dashboard-title">Analytics Overview</h1>
        <p className="dashboard-subtitle">Live Zyvo platform performance metrics.</p>
      </div>
      
      <div className="stats-grid">
        <Card title="Total Users" value={liveStats.loading ? '...' : liveStats.users.length} />
        <Card title="Active Restaurants" value={liveStats.loading ? '...' : liveStats.restaurants.length} />
        <Card title="Total Orders" value={liveStats.loading ? '...' : liveStats.orders.length} />
        <Card title="Shared Rides" value="0 (Coming Soon)" />
        <Card title="Total Revenue" value={`₹${totalRevenue}`} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
        
        {/* Recent Restaurants Table */}
        <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem' }}>Recently Joined Restaurants</h3>
          <Table 
            columns={['Name', 'Address', 'Rating']} 
            data={liveStats.restaurants.slice(0, 5).map(r => ({ name: r.name, address: r.address, rating: r.rating || 'New' }))} 
          />
        </div>

        {/* Recent Users Table */}
        <div style={{ background: 'var(--surface)', padding: '1.5rem', borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-sm)' }}>
          <h3 className="section-title" style={{ fontSize: '1.1rem' }}>Recently Joined Users</h3>
          <Table 
            columns={['Name', 'Email', 'Role']} 
            data={liveStats.users.slice(0, 5).map(u => ({ name: u.name, email: u.email, role: u.role }))} 
          />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
