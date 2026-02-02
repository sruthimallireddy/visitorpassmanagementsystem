import React, { useState, useEffect } from 'react';
import { checkLogAPI } from '../services/api';
import '../styles/CheckLogs.css';

const CheckLogsPage = () => {
  const [checkLogs, setCheckLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterGate, setFilterGate] = useState('');

  useEffect(() => {
    fetchCheckLogs();
  }, [filterStatus, filterGate]);

  const fetchCheckLogs = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (filterStatus) filters.status = filterStatus;
      if (filterGate) filters.checkInGate = filterGate;

      const response = await checkLogAPI.getAll(filters);
      setCheckLogs(response.data.data || []);
    } catch (error) {
      console.error('Failed to fetch check logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateDuration = (checkInTime, checkOutTime) => {
    if (!checkOutTime) return 'Still inside';
    const diff = new Date(checkOutTime) - new Date(checkInTime);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
  };

  return (
    <div className="list-container">
      <h2>Check-In/Check-Out Logs</h2>

      <div className="filter-section">
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="checked_in">Checked In</option>
          <option value="checked_out">Checked Out</option>
          <option value="exited_without_checkout">Exited Without Checkout</option>
        </select>

        <select value={filterGate} onChange={(e) => setFilterGate(e.target.value)}>
          <option value="">All Gates</option>
          <option value="Gate-1">Gate-1</option>
          <option value="Gate-2">Gate-2</option>
          <option value="Gate-3">Gate-3</option>
          <option value="Main Gate">Main Gate</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : checkLogs.length === 0 ? (
        <p>No check logs found</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Visitor Name</th>
              <th>Email</th>
              <th>Check-In Time</th>
              <th>Check-Out Time</th>
              <th>Duration</th>
              <th>Gate</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {checkLogs.map((log) => (
              <tr key={log._id}>
                <td>{log.visitorName}</td>
                <td>{log.visitorEmail}</td>
                <td>{new Date(log.checkInTime).toLocaleString()}</td>
                <td>{log.checkOutTime ? new Date(log.checkOutTime).toLocaleString() : '-'}</td>
                <td>{calculateDuration(log.checkInTime, log.checkOutTime)}</td>
                <td>{log.checkInGate}</td>
                <td>
                  <span className={`status-badge status-${log.status}`}>
                    {log.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default CheckLogsPage;
