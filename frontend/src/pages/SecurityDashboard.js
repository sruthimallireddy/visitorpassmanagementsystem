import React, { useState, useEffect } from 'react';
import { checkLogAPI } from '../services/api';
import '../styles/Dashboard.css';

export default function SecurityDashboard() {
  const [activeVisitors, setActiveVisitors] = useState([]);
  const [todayStats, setTodayStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const activeResponse = await checkLogAPI.getActiveVisitors();
      const statsResponse = await checkLogAPI.getTodayStats();

      if (activeResponse.data.success) {
        setActiveVisitors(activeResponse.data.data || []);
      }
      if (statsResponse.data.success) {
        setTodayStats(statsResponse.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="dashboard-container">
      <h1>Security Dashboard</h1>
      {error && <div className="error-message">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Active Visitors</h3>
          <p className="stat-value">{activeVisitors.length || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Today Check-Ins</h3>
          <p className="stat-value">{todayStats?.totalCheckIns || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Today Check-Outs</h3>
          <p className="stat-value">{todayStats?.totalCheckOuts || 0}</p>
        </div>
      </div>

      <div className="section">
        <h2>Active Visitors</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Check-In Time</th>
              <th>Gate</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {activeVisitors.map(log => (
              <tr key={log._id}>
                <td>{log.visitorId?.firstName} {log.visitorId?.lastName}</td>
                <td>{log.visitorId?.email}</td>
                <td>{new Date(log.checkInTime).toLocaleString()}</td>
                <td>{log.checkInGate}</td>
                <td><span className={`status-badge ${log.status}`}>{log.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
