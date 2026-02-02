import React, { useState, useEffect } from 'react';
import { visitorAPI } from '../services/api';
import '../styles/Lists.css';

export default function VisitorsList() {
  const [visitors, setVisitors] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedVisitor, setSelectedVisitor] = useState(null);

  useEffect(() => {
    fetchVisitors();
  }, [filter]);

  const fetchVisitors = async () => {
    setLoading(true);
    try {
      let response;
      if (filter === 'all') {
        response = await visitorAPI.getAllVisitors();
      } else {
        response = await visitorAPI.getVisitorsByStatus(filter);
      }
      
      if (response.data.success) {
        setVisitors(response.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch visitors');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    
    if (term.trim() === '') {
      fetchVisitors();
      return;
    }

    setLoading(true);
    try {
      const response = await visitorAPI.searchVisitors(term);
      if (response.data.success) {
        setVisitors(response.data.data || []);
      }
    } catch (error) {
      console.error('Search failed:', error);
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const filteredVisitors = filter === 'all' 
    ? visitors 
    : visitors.filter(v => v.status === filter);

  if (loading) return <div className="loading">Loading visitors...</div>;

  return (
    <div className="list-container">
      <h1>Visitors Management</h1>
      {error && <div className="error-message">{error}</div>}

      <div className="filter-section">
        <div>
          <label>Filter by Status:</label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="checked_in">Checked In</option>
            <option value="checked_out">Checked Out</option>
          </select>
        </div>
        <div>
          <label>Search Visitor:</label>
          <input 
            type="text" 
            placeholder="Search by name, email, or phone..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>
      </div>

      <div style={{ marginBottom: '10px', color: '#666', fontSize: '13px' }}>
        Found {filteredVisitors.length} visitor(s)
      </div>

      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Organization</th>
            <th>Purpose</th>
            <th>Visit Date</th>
            <th>Status</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredVisitors.map(visitor => (
            <tr key={visitor._id}>
              <td>{visitor.firstName} {visitor.lastName}</td>
              <td>{visitor.email}</td>
              <td>{visitor.phone}</td>
              <td>{visitor.organizationName || 'N/A'}</td>
              <td>{visitor.purpose}</td>
              <td>{new Date(visitor.visitDate).toLocaleDateString()}</td>
              <td><span className={`status-badge ${visitor.status}`}>{visitor.status}</span></td>
              <td>
                <button className="btn-small" onClick={() => setSelectedVisitor(visitor)}>
                  View
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedVisitor && (
        <div className="modal-overlay" onClick={() => setSelectedVisitor(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>Visitor Details</h2>
            <p><strong>Name:</strong> {selectedVisitor.firstName} {selectedVisitor.lastName}</p>
            <p><strong>Email:</strong> {selectedVisitor.email}</p>
            <p><strong>Phone:</strong> {selectedVisitor.phone}</p>
            <p><strong>Organization:</strong> {selectedVisitor.organizationName || 'N/A'}</p>
            <p><strong>Purpose:</strong> {selectedVisitor.purpose}</p>
            <p><strong>Visit Date:</strong> {new Date(selectedVisitor.visitDate).toLocaleDateString()}</p>
            <p><strong>ID Proof Type:</strong> {selectedVisitor.idProofType}</p>
            <p><strong>ID Proof Number:</strong> {selectedVisitor.idProofNumber}</p>
            <p><strong>Vehicle Number:</strong> {selectedVisitor.vehicleNumber || 'N/A'}</p>
            <p><strong>Address:</strong> {selectedVisitor.address || 'N/A'}</p>
            <p><strong>Emergency Contact:</strong> {selectedVisitor.emergencyContact || 'N/A'}</p>
            <p><strong>Status:</strong> {selectedVisitor.status}</p>
            <button className="btn-secondary" onClick={() => setSelectedVisitor(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
