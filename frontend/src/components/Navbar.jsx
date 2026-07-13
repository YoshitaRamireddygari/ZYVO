import React from 'react';
import { NavLink } from 'react-router-dom';
import './Navbar.css';

const Navbar = () => {
  return (
    <nav className="navbar">
      <div className="nav-brand">ZYVO</div>
      <div className="nav-links">
        <NavLink to="/" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Dashboard</NavLink>
        <NavLink to="/users" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Users</NavLink>
        <NavLink to="/restaurants" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Restaurants</NavLink>
        <NavLink to="/orders" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Orders</NavLink>
        <NavLink to="/rides" className={({isActive}) => isActive ? "nav-link active" : "nav-link"}>Rides</NavLink>
      </div>
    </nav>
  );
};

export default Navbar;
