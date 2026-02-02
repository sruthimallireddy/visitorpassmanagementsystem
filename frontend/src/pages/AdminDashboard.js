import React, { useState, useEffect } from 'react';
import { reportAPI, visitorAPI } from '../services/api';
import '../styles/Dashboard.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await reportAPI.getDashboardStats();
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard-container">
      <h1>Admin Dashboard</h1>
      {error && <div className="error-message">{error}</div>}

      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Visitors</h3>
            <p className="stat-value">{stats.totalVisitors || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Total Appointments</h3>
            <p className="stat-value">{stats.totalAppointments || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Total Passes</h3>
            <p className="stat-value">{stats.totalPasses || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Active Visitors</h3>
            <p className="stat-value">{stats.activeVisitors || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Pending Approvals</h3>
            <p className="stat-value">{stats.pendingAppointments || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Approved Appointments</h3>
            <p className="stat-value">{stats.approvedAppointments || 0}</p>
          </div>
        </div>
      )}
    </div>
  );
}
