import React, { useState, useEffect } from 'react';
import { visitorAPI, passAPI } from '../services/api';
import '../styles/Forms.css';

export default function IssuePass() {
  const [visitors, setVisitors] = useState([]);
  const [selectedVisitor, setSelectedVisitor] = useState('');
  const [selectedVisitorData, setSelectedVisitorData] = useState(null);
  const [validFrom, setValidFrom] = useState('');
  const [validUpto, setValidUpto] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [issuedPass, setIssuedPass] = useState(null);

  useEffect(() => {
    fetchApprovedVisitors();
  }, []);

  const fetchApprovedVisitors = async () => {
    try {
      const response = await visitorAPI.getVisitorsByStatus('approved');
      if (response.data.success) {
        setVisitors(response.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch visitors');
    }
  };

  const handleVisitorChange = (e) => {
    const visitorId = e.target.value;
    setSelectedVisitor(visitorId);
    const visitor = visitors.find(v => v._id === visitorId);
    setSelectedVisitorData(visitor || null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    setIssuedPass(null);

    try {
      const passData = {
        visitorId: selectedVisitor,
        validFrom: validFrom || new Date().toISOString(),
        validUpto: validUpto || new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      };

      const response = await passAPI.issuePass(passData);

      if (response.data.success) {
        setIssuedPass(response.data.data);
        setSuccess('✅ Pass issued successfully!');
        setSelectedVisitor('');
        setSelectedVisitorData(null);
        setValidFrom('');
        setValidUpto('');
        setTimeout(() => {
          setSuccess('');
          setIssuedPass(null);
        }, 5000);
      }
    } catch (err) {
      setError('❌ ' + (err.response?.data?.message || 'Failed to issue pass'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        {/* Form Section */}
        <div className="form-card">
          <h1>Issue Visitor Pass</h1>
          
          {error && <div className="form-error" style={{ marginBottom: '15px' }}>{error}</div>}
          {success && <div className="form-success" style={{ marginBottom: '15px', backgroundColor: '#d4edda', color: '#155724', padding: '12px', borderRadius: '4px', border: '1px solid #c3e6cb' }}>{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Select Approved Visitor *</label>
              <select 
                value={selectedVisitor} 
                onChange={handleVisitorChange}
                required
                style={{ padding: '8px', borderRadius: '4px', border: '1px solid #ddd', width: '100%' }}
              >
                <option value="">-- Choose a visitor --</option>
                {visitors.map(visitor => (
                  <option key={visitor._id} value={visitor._id}>
                    {visitor.firstName} {visitor.lastName} ({visitor.email})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div className="form-group">
                <label>Valid From</label>
                <input 
                  type="datetime-local" 
                  value={validFrom} 
                  onChange={(e) => setValidFrom(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Valid Upto</label>
                <input 
                  type="datetime-local" 
                  value={validUpto} 
                  onChange={(e) => setValidUpto(e.target.value)}
                />
              </div>
            </div>

            <p style={{ fontSize: '12px', color: '#666', marginBottom: '15px', backgroundColor: '#f9f9f9', padding: '10px', borderRadius: '4px', borderLeft: '4px solid #007bff' }}>
              ℹ️ If dates are not specified, the pass will be valid for 24 hours from issuance.
            </p>

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%' }}>
              {loading ? 'Issuing Pass...' : '🎫 Issue Pass'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '15px', color: '#666', fontSize: '12px' }}>
            Only visitors with 'Approved' status can be issued passes.
          </p>
        </div>

        {/* Visitor Preview Section */}
        {selectedVisitorData && (
          <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px', border: '1px solid #ddd' }}>
            <h3 style={{ marginTop: 0, color: '#333' }}>👤 Visitor Preview</h3>
            <div style={{ fontSize: '14px', lineHeight: '1.8' }}>
              <p><strong>Name:</strong> {selectedVisitorData.firstName} {selectedVisitorData.lastName}</p>
              <p><strong>Email:</strong> {selectedVisitorData.email}</p>
              <p><strong>Phone:</strong> {selectedVisitorData.phone}</p>
              <p><strong>Organization:</strong> {selectedVisitorData.organizationName || 'N/A'}</p>
              <p><strong>Purpose:</strong> {selectedVisitorData.purpose}</p>
              <p><strong>Visit Date:</strong> {new Date(selectedVisitorData.visitDate).toLocaleDateString()}</p>
              <p><strong>ID Proof Type:</strong> {selectedVisitorData.idProofType}</p>
              <p><strong>ID Proof:</strong> {selectedVisitorData.idProofNumber}</p>
              <p><strong>Vehicle:</strong> {selectedVisitorData.vehicleNumber || 'N/A'}</p>
              <p><strong>Address:</strong> {selectedVisitorData.address || 'N/A'}</p>
            </div>
          </div>
        )}
      </div>

      {/* Issued Pass Display */}
      {issuedPass && (
        <div style={{ marginTop: '20px', backgroundColor: '#e8f5e9', border: '2px solid #4caf50', borderRadius: '8px', padding: '20px' }}>
          <h3 style={{ color: '#2e7d32', marginTop: 0 }}>✅ Pass Issued Successfully!</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <p><strong>Pass Number:</strong> {issuedPass.passNumber}</p>
              <p><strong>Visitor:</strong> {issuedPass.visitorDetails?.firstName} {issuedPass.visitorDetails?.lastName}</p>
              <p><strong>Issued Date:</strong> {new Date(issuedPass.issuedDate).toLocaleString()}</p>
              <p><strong>Valid Upto:</strong> {new Date(issuedPass.validUpto).toLocaleString()}</p>
              <p><strong>Status:</strong> <span style={{ backgroundColor: '#4caf50', color: 'white', padding: '4px 8px', borderRadius: '4px', fontSize: '12px' }}>{issuedPass.status}</span></p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ marginBottom: '10px' }}>QR Code Data:</p>
              <code style={{ 
                background: '#fff', 
                padding: '10px', 
                display: 'block', 
                borderRadius: '4px',
                fontSize: '11px',
                wordBreak: 'break-all',
                border: '1px solid #ddd',
                maxHeight: '150px',
                overflow: 'auto'
              }}>
                {typeof issuedPass.qrCode === 'string' ? issuedPass.qrCode : JSON.stringify(issuedPass.qrCode, null, 2)}
              </code>
            </div>
          </div>
          <div style={{ marginTop: '15px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button onClick={() => window.open(`http://localhost:5000/api/passes/${issuedPass._id}/pdf`, '_blank')} className="btn-primary">
              📥 Download PDF Badge
            </button>
            <button onClick={() => window.open(`http://localhost:5000/api/passes/${issuedPass._id}/qrcode`, '_blank')} className="btn-primary">
              📷 Download QR Code
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
