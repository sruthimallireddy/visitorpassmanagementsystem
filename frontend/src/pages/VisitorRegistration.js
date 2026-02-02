import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { visitorAPI } from '../services/api';
import '../styles/Auth.css';

export default function VisitorRegistration() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    organizationName: '',
    purpose: '',
    visitDate: '',
    idProofType: 'aadhar',
    idProofNumber: '',
    vehicleNumber: '',
    address: '',
    emergencyContact: '',
    notes: ''
  });
  const [files, setFiles] = useState({
    photo: null,
    idProof: null
  });
  const [previews, setPreviews] = useState({
    photo: '',
    idProof: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const { name, files: fileList } = e.target;
    if (fileList && fileList[0]) {
      const file = fileList[0];
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError(`File size exceeds 5MB for ${name}`);
        return;
      }

      // Validate file type (only images)
      if (!file.type.startsWith('image/')) {
        setError(`Only image files allowed for ${name}`);
        return;
      }

      setFiles(prev => ({ ...prev, [name]: file }));
      setError('');

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviews(prev => ({ ...prev, [name]: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Create FormData for file upload
      const submissionData = new FormData();
      
      // Add form fields
      Object.keys(formData).forEach(key => {
        submissionData.append(key, formData[key]);
      });

      // Add files if selected
      if (files.photo) {
        submissionData.append('photo', files.photo);
      }
      if (files.idProof) {
        submissionData.append('idProof', files.idProof);
      }

      // Use fetch for file upload
      const response = await fetch('http://localhost:5000/api/visitors/register', {
        method: 'POST',
        body: submissionData
      });

      const data = await response.json();
      
      if (data.success) {
        setSuccess('Visitor registered successfully!');
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      } else {
        setError(data.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '700px' }}>
        <h1>Visitor Registration</h1>
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="form-group">
              <label>First Name *</label>
              <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required />
            </div>

            <div className="form-group">
              <label>Last Name *</label>
              <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Phone *</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Organization</label>
            <input type="text" name="organizationName" value={formData.organizationName} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Purpose of Visit *</label>
            <input type="text" name="purpose" value={formData.purpose} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Visit Date *</label>
            <input type="date" name="visitDate" value={formData.visitDate} onChange={handleChange} required />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            <div className="form-group">
              <label>ID Proof Type *</label>
              <select name="idProofType" value={formData.idProofType} onChange={handleChange} required>
                <option value="aadhar">Aadhar</option>
                <option value="passport">Passport</option>
                <option value="driving-license">Driving License</option>
                <option value="pan">PAN Card</option>
              </select>
            </div>

            <div className="form-group">
              <label>ID Proof Number *</label>
              <input type="text" name="idProofNumber" value={formData.idProofNumber} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group" style={{ border: '2px dashed #007bff', padding: '15px', borderRadius: '4px', backgroundColor: '#f9f9f9' }}>
            <label style={{ fontWeight: 'bold', color: '#007bff' }}>📷 Visitor Photo</label>
            <input 
              type="file" 
              name="photo" 
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: 'block', marginBottom: '10px', width: '100%' }}
            />
            {previews.photo && (
              <div style={{ marginTop: '10px', textAlign: 'center' }}>
                <img src={previews.photo} alt="Photo preview" style={{ maxWidth: '150px', maxHeight: '150px', borderRadius: '4px', border: '1px solid #ddd' }} />
                <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>Photo uploaded: {files.photo?.name}</p>
              </div>
            )}
          </div>

          <div className="form-group" style={{ border: '2px dashed #28a745', padding: '15px', borderRadius: '4px', backgroundColor: '#f9f9f9' }}>
            <label style={{ fontWeight: 'bold', color: '#28a745' }}>🆔 ID Proof Document</label>
            <input 
              type="file" 
              name="idProof" 
              onChange={handleFileChange}
              accept="image/*"
              style={{ display: 'block', marginBottom: '10px', width: '100%' }}
            />
            {previews.idProof && (
              <div style={{ marginTop: '10px', textAlign: 'center' }}>
                <img src={previews.idProof} alt="ID proof preview" style={{ maxWidth: '150px', maxHeight: '150px', borderRadius: '4px', border: '1px solid #ddd' }} />
                <p style={{ fontSize: '12px', color: '#666', marginTop: '5px' }}>ID proof uploaded: {files.idProof?.name}</p>
              </div>
            )}
          </div>

          <div className="form-group">
            <label>Vehicle Number</label>
            <input type="text" name="vehicleNumber" value={formData.vehicleNumber} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Address</label>
            <textarea name="address" value={formData.address} onChange={handleChange} rows="3"></textarea>
          </div>

          <div className="form-group">
            <label>Emergency Contact</label>
            <input type="tel" name="emergencyContact" value={formData.emergencyContact} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label>Notes</label>
            <textarea name="notes" value={formData.notes} onChange={handleChange} rows="3"></textarea>
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%' }}>
            {loading ? 'Registering...' : 'Register as Visitor'}
          </button>
        </form>
      </div>
    </div>
  );
}
