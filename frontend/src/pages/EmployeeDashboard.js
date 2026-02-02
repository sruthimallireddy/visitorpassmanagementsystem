import React, { useState, useEffect } from 'react';
import { visitorAPI, passAPI } from '../services/api';
import useAuthStore from '../stores/authStore';
import '../styles/Dashboard.css';

const EmployeeDashboard = () => {
  const user = useAuthStore((state) => state.user);
  const [stats, setStats] = useState({
    totalVisitors: 0,
    totalAppointments: 0,
    totalPasses: 0
  });
  const [visitors, setVisitors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployeeDashboard();
  }, []);

  const fetchEmployeeDashboard = async () => {
    try {
      const visitorsRes = await visitorAPI.getAll({ hostEmployee: user?.id });
      const passesRes = await passAPI.getAll();

      setStats({
        totalVisitors: visitorsRes.data.count || 0,
        totalAppointments: 0,
        totalPasses: passesRes.data.count || 0
      });

      setVisitors(visitorsRes.data.data?.slice(0, 10) || []);
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="dashboard">Loading...</div>;

  return (
    <div className="dashboard">
      <h2>Employee Dashboard</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <h3>My Visitors</h3>
          <p className="stat-value">{stats.totalVisitors}</p>
        </div>
        <div className="stat-card">
          <h3>Pending Approvals</h3>
          <p className="stat-value">0</p>
        </div>
        <div className="stat-card">
          <h3>Total Passes Issued</h3>
          <p className="stat-value">{stats.totalPasses}</p>
        </div>
      </div>

      <div className="recent-section">
        <h3>Recent Visitors</h3>
        {visitors.length === 0 ? (
          <p>No visitors yet</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Purpose</th>
                <th>Visit Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visitors.map((visitor) => (
                <tr key={visitor._id}>
                  <td>{visitor.firstName} {visitor.lastName}</td>
                  <td>{visitor.email}</td>
                  <td>{visitor.purpose}</td>
                  <td>{new Date(visitor.visitDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`status-badge status-${visitor.status}`}>
                      {visitor.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default EmployeeDashboard;
