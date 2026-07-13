import React from 'react';

const Placeholder = ({ title }) => {
  return (
    <div className="fade-in">
      <div style={{ marginBottom: '2.5rem' }}>
        <h1 style={{ color: 'var(--primary-dark)', fontSize: '2.25rem', fontWeight: '800', marginBottom: '0.5rem' }}>
          {title}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Manage and monitor {title.toLowerCase()}.</p>
      </div>
      
      <div style={{ 
        padding: '3rem', 
        background: 'var(--surface)', 
        borderRadius: 'var(--radius)', 
        boxShadow: 'var(--shadow-sm)',
        border: '1px dashed var(--border-color)',
        textAlign: 'center'
      }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', fontWeight: '500' }}>
          Data for {title} will be fetched from the backend API.
        </p>
      </div>
    </div>
  );
};

export default Placeholder;
