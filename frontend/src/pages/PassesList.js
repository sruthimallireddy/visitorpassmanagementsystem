import React, { useState, useEffect } from 'react';
import { passAPI } from '../services/api';
import '../styles/PassesList.css';

const PassesList = () => {
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPass, setSelectedPass] = useState(null);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    fetchPasses();
  }, [filterStatus]);

  const fetchPasses = async () => {
    setLoading(true);
    try {
      const response = await passAPI.getAllPasses();
      if (response.data.success) {
        setPasses(response.data.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch passes:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPasses = passes.filter(pass => {
    const matchesStatus = !filterStatus || pass.status === filterStatus;
    const matchesSearch = 
      !searchTerm ||
      pass.passNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pass.visitorDetails?.firstName + ' ' + pass.visitorDetails?.lastName).toLowerCase().includes(searchTerm.toLowerCase()) ||
      pass.visitorDetails?.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const downloadPDF = (passId) => {
    try {
      window.open(`http://localhost:5000/api/passes/${passId}/pdf`, '_blank');
    } catch (err) {
      alert('Failed to download PDF');
    }
  };

  const downloadQRCode = (passId) => {
    try {
      window.open(`http://localhost:5000/api/passes/${passId}/qrcode`, '_blank');
    } catch (err) {
      alert('Failed to download QR code');
    }
  };

  return (
    <div className="list-container">
      <h1>Visitor Passes Management</h1>

      <div className="filter-section">
        <div>
          <label>Filter by Status:</label>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="used">Used</option>
            <option value="expired">Expired</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div>
          <label>Search:</label>
          <input 
            type="text" 
            placeholder="Search by pass number, name, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      <div style={{ marginBottom: '10px', color: '#666', fontSize: '13px' }}>
        Found {filteredPasses.length} pass(es)
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : filteredPasses.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#999' }}>No passes found</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Pass Number</th>
              <th>Visitor Name</th>
              <th>Email</th>
              <th>Issued Date</th>
              <th>Valid Upto</th>
              <th>Scans</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredPasses.map(pass => (
              <tr key={pass._id}>
                <td><strong>{pass.passNumber}</strong></td>
                <td>{pass.visitorDetails?.firstName} {pass.visitorDetails?.lastName}</td>
                <td>{pass.visitorDetails?.email}</td>
                <td>{new Date(pass.issuedDate).toLocaleDateString()}</td>
                <td>{new Date(pass.validUpto).toLocaleDateString()}</td>
                <td>{pass.scanCount || 0}</td>
                <td><span className={`status-badge ${pass.status}`}>{pass.status}</span></td>
                <td style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                  <button className="btn-small" onClick={() => { setSelectedPass(pass); setShowQRModal(true); }}>
                    View QR
                  </button>
                  <button className="btn-small" onClick={() => downloadPDF(pass._id)}>
                    PDF
                  </button>
                  <button className="btn-small" onClick={() => downloadQRCode(pass._id)}>
                    QR
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showQRModal && selectedPass && (
        <div className="modal-overlay" onClick={() => { setShowQRModal(false); setSelectedPass(null); }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '400px' }}>
            <h2>Pass QR Code</h2>
            <p><strong>Pass Number:</strong> {selectedPass.passNumber}</p>
            <p><strong>Visitor:</strong> {selectedPass.visitorDetails?.firstName} {selectedPass.visitorDetails?.lastName}</p>
            <p><strong>Status:</strong> <span className={`status-badge ${selectedPass.status}`}>{selectedPass.status}</span></p>
            <p><strong>Valid Upto:</strong> {new Date(selectedPass.validUpto).toLocaleDateString()}</p>
            
            <div style={{ textAlign: 'center', margin: '20px 0' }}>
              <p style={{ color: '#666', fontSize: '12px' }}>QR Code Data:</p>
              <code style={{ 
                background: '#f5f5f5', 
                padding: '10px', 
                display: 'block', 
                borderRadius: '4px',
                fontSize: '11px',
                wordBreak: 'break-all',
                maxHeight: '150px',
                overflow: 'auto'
              }}>
                {JSON.stringify(selectedPass.qrCode, null, 2)}
              </code>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button className="btn-primary" onClick={() => downloadPDF(selectedPass._id)}>
                Download PDF Badge
              </button>
              <button className="btn-primary" onClick={() => downloadQRCode(selectedPass._id)}>
                Download QR Image
              </button>
            </div>
            
            <button className="btn-secondary" onClick={() => { setShowQRModal(false); setSelectedPass(null); }} style={{ width: '100%', marginTop: '10px' }}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PassesList;
