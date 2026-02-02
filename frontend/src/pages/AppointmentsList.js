import React, { useState, useEffect } from 'react';
import { appointmentAPI } from '../services/api';
import '../styles/Lists.css';

export default function AppointmentsList() {
  const [appointments, setAppointments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [action, setAction] = useState('');
  const [remark, setRemark] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      let response;
      if (filter === 'pending') {
        response = await appointmentAPI.getPendingAppointments();
      } else {
        response = await appointmentAPI.getAllAppointments();
      }
      
      if (response.data.success) {
        setAppointments(response.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  };

  const filteredAppointments = appointments.filter(apt => {
    const matchesSearch = 
      !searchTerm ||
      (apt.visitorDetails?.firstName + ' ' + apt.visitorDetails?.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.visitorDetails?.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      apt.visitorDetails?.phone.includes(searchTerm);
    return matchesSearch;
  });

  const handleApprove = async () => {
    try {
      await appointmentAPI.approveAppointment(selectedAppointment._id, { remark });
      setSelectedAppointment(null);
      setRemark('');
      fetchAppointments();
      alert('Appointment approved!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to approve');
    }
  };

  const handleReject = async () => {
    try {
      await appointmentAPI.rejectAppointment(selectedAppointment._id, { reason: remark });
      setSelectedAppointment(null);
      setRemark('');
      fetchAppointments();
      alert('Appointment rejected!');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to reject');
    }
  };

  if (loading) return <div className="loading">Loading appointments...</div>;

  return (
    <div className="list-container">
      <h1>Appointments Management</h1>
      {error && <div className="error-message">{error}</div>}

      <div className="filter-section">
        <div>
          <label>Filter by Status:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
        <div>
          <label>Search Appointment:</label>
          <input 
            type="text" 
            placeholder="Search by visitor name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div style={{ marginBottom: '10px', color: '#666', fontSize: '13px' }}>
        Found {filteredAppointments.length} appointment(s)
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Visitor Name</th>
            <th>Email</th>
            <th>Appointment Date</th>
            <th>Time Slot</th>
            <th>Purpose</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredAppointments.map(apt => (
            <tr key={apt._id}>
              <td>{apt.visitorName}</td>
              <td>{apt.visitorEmail}</td>
              <td>{new Date(apt.appointmentDate).toLocaleDateString()}</td>
              <td>{apt.timeSlot}</td>
              <td>{apt.purpose}</td>
              <td><span className={`status-badge ${apt.status}`}>{apt.status}</span></td>
              <td>
                <button className="btn-small" onClick={() => { setSelectedAppointment(apt); setAction('view'); }}>
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedAppointment && (
        <div className="modal-overlay" onClick={() => setSelectedAppointment(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Appointment Details</h2>
            <p><strong>Visitor:</strong> {selectedAppointment.visitorName}</p>
            <p><strong>Email:</strong> {selectedAppointment.visitorEmail}</p>
            <p><strong>Phone:</strong> {selectedAppointment.visitorPhone}</p>
            <p><strong>Date:</strong> {new Date(selectedAppointment.appointmentDate).toLocaleDateString()}</p>
            <p><strong>Time Slot:</strong> {selectedAppointment.timeSlot}</p>
            <p><strong>Purpose:</strong> {selectedAppointment.purpose}</p>
            <p><strong>Number of Guests:</strong> {selectedAppointment.numberOfGuests}</p>
            <p><strong>Status:</strong> {selectedAppointment.status}</p>

            {selectedAppointment.status === 'pending' && (
              <>
                <textarea
                  placeholder="Add remarks or reason..."
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  style={{ width: '100%', padding: '8px', marginTop: '10px' }}
                />
                <div style={{ marginTop: '10px' }}>
                  <button className="btn-primary" onClick={() => { setAction('approve'); handleApprove(); }}>
                    Approve
                  </button>
                  <button className="btn-danger" onClick={() => { setAction('reject'); handleReject(); }}>
                    Reject
                  </button>
                </div>
              </>
            )}

            <button className="btn-secondary" onClick={() => setSelectedAppointment(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
