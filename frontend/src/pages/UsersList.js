import React, { useState, useEffect } from 'react';
import { userAPI } from '../services/api';
import '../styles/Lists.css';

export default function UsersList() {
  const [users, setUsers] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, [filter]);

  const fetchUsers = async () => {
    try {
      let response;
      if (filter === 'all') {
        response = await userAPI.getAllUsers();
      } else {
        response = await userAPI.getUsersByRole(filter);
      }
      
      if (response.data.success) {
        setUsers(response.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
    } finally {
      setLoading(false);
    }
  };

  const handleDeactivate = async (userId) => {
    if (window.confirm('Are you sure you want to deactivate this user?')) {
      try {
        await userAPI.deactivateUser(userId);
        alert('User deactivated successfully!');
        fetchUsers();
        setSelectedUser(null);
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to deactivate user');
      }
    }
  };

  const handleActivate = async (userId) => {
    if (window.confirm('Are you sure you want to activate this user?')) {
      try {
        await userAPI.activateUser(userId);
        alert('User activated successfully!');
        fetchUsers();
        setSelectedUser(null);
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to activate user');
      }
    }
  };

  if (loading) return <div className="loading">Loading users...</div>;

  return (
    <div className="list-container">
      <h1>Users Management</h1>
      {error && <div className="error-message">{error}</div>}

      <div className="filter-section">
        <label>Filter by Role:</label>
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Roles</option>
          <option value="admin">Admin</option>
          <option value="security">Security</option>
          <option value="employee">Employee</option>
          <option value="visitor">Visitor</option>
        </select>
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Role</th>
            <th>Status</th>
            <th>Last Login</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user._id}>
              <td>{user.fullName}</td>
              <td>{user.email}</td>
              <td>{user.phone || 'N/A'}</td>
              <td><span className="role-badge">{user.role}</span></td>
              <td><span className={`status-badge ${user.isActive ? 'active' : 'inactive'}`}>{user.isActive ? 'Active' : 'Inactive'}</span></td>
              <td>{user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}</td>
              <td>
                <button className="btn-small" onClick={() => setSelectedUser(user)}>
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedUser && (
        <div className="modal-overlay" onClick={() => setSelectedUser(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>User Details</h2>
            <p><strong>Name:</strong> {selectedUser.fullName}</p>
            <p><strong>Email:</strong> {selectedUser.email}</p>
            <p><strong>Phone:</strong> {selectedUser.phone || 'N/A'}</p>
            <p><strong>Role:</strong> {selectedUser.role}</p>
            <p><strong>Status:</strong> {selectedUser.isActive ? 'Active' : 'Inactive'}</p>
            <p><strong>Last Login:</strong> {selectedUser.lastLogin ? new Date(selectedUser.lastLogin).toLocaleString() : 'Never'}</p>
            <p><strong>Login Count:</strong> {selectedUser.loginCount || 0}</p>

            <div style={{ marginTop: '15px' }}>
              {selectedUser.isActive ? (
                <button 
                  className="btn-danger" 
                  onClick={() => handleDeactivate(selectedUser._id)}
                  style={{ width: '100%' }}
                >
                  Deactivate User
                </button>
              ) : (
                <button 
                  className="btn-primary" 
                  onClick={() => handleActivate(selectedUser._id)}
                  style={{ width: '100%' }}
                >
                  Activate User
                </button>
              )}
            </div>

            <button className="btn-secondary" onClick={() => setSelectedUser(null)} style={{ width: '100%', marginTop: '10px' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
