import React, { useState, useRef, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { checkLogAPI, passAPI } from '../services/api';
import '../styles/QRScanner.css';

export default function QRScannerPage() {
  const [scanResult, setScanResult] = useState(null);
  const [passDetails, setPassDetails] = useState(null);
  const [passNumber, setPassNumber] = useState(null);
  const [action, setAction] = useState('check-in'); // check-in or check-out
  const [gate, setGate] = useState('Gate-1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [scanner, setScanner] = useState(null);
  const [manualInput, setManualInput] = useState('');
  const [cameraInitialized, setCameraInitialized] = useState(false);
  const scannerRef = useRef(null);
  const hasInitialized = useRef(false);

  useEffect(() => {
    if (!passDetails && !hasInitialized.current) {
      // Wait for the element to be rendered before initializing
      const timer = setTimeout(() => {
        const initScanner = async () => {
          try {
            // Check if element exists
            const element = document.getElementById('qr-reader');
            if (!element) {
              throw new Error('HTML Element with id=qr-reader not found');
            }

            hasInitialized.current = true;
            const html5QrcodeScanner = new Html5Qrcode('qr-reader');
            
            await html5QrcodeScanner.start(
              { facingMode: 'environment' },
              { fps: 10, qrbox: 250 },
              (decodedText) => {
                handleScanSuccess(decodedText);
              },
              (errorMessage) => {
                // Silently ignore scanning errors
              }
            );
            setScanner(html5QrcodeScanner);
            setCameraInitialized(true);
            setError('');
          } catch (err) {
            console.error('Error initializing scanner:', err);
            hasInitialized.current = false;
            setCameraInitialized(false);
            
            // Provide detailed error message
            let errorMsg = 'Failed to initialize camera. ';
            const errorName = err?.name || '';
            const errorMessage = err?.message || '';
            const errorString = err?.toString?.() || '';
            
            if (errorName === 'NotAllowedError' || errorMessage.includes('Permission denied') || errorString.includes('Permission denied')) {
              errorMsg += 'Camera permission denied. Please allow camera access and refresh the page.';
            } else if (errorName === 'NotFoundError' || errorMessage.includes('No camera found') || errorString.includes('No camera')) {
              errorMsg += 'No camera found on this device.';
            } else if (errorName === 'NotSupportedError') {
              errorMsg += 'HTTPS is required to use camera. Please access via HTTPS.';
            } else if (errorMessage) {
              errorMsg += errorMessage;
            } else if (errorString) {
              errorMsg += errorString;
            } else {
              errorMsg += 'Please check camera permissions and refresh the page.';
            }
            
            setError(errorMsg);
          }
        };

        initScanner();
      }, 100); // Small delay to ensure DOM is rendered

      return () => clearTimeout(timer);
    }
  }, [passDetails]);

  const handleScanSuccess = (decodedText) => {
    try {
      setLoading(true);
      setScanResult(decodedText);
      
      // Stop scanner after successful scan
      if (scanner) {
        scanner.stop().catch(() => {});
      }
      
      // Try to parse as JSON first
      let extractedPassNumber = null;
      try {
        const qrData = JSON.parse(decodedText);
        extractedPassNumber = qrData.passNumber || decodedText.trim();
      } catch (e) {
        // If not JSON, treat entire content as pass number
        extractedPassNumber = decodedText.trim();
      }
      
      if (!extractedPassNumber) {
        setError('Invalid QR code: no pass number found');
        setLoading(false);
        return;
      }
      
      setPassNumber(extractedPassNumber);
      
      // Verify pass
      verifyAndDisplayPass(extractedPassNumber);
    } catch (err) {
      console.error('Scan error:', err);
      setError('Error processing QR code');
      setLoading(false);
    }
  };

  const verifyAndDisplayPass = async (passNumber) => {
    try {
      console.log('Verifying pass:', passNumber);
      const verifyResponse = await passAPI.verifyPass(passNumber);
      console.log('Verify response:', verifyResponse);
      
      if (verifyResponse.data.success) {
        setPassDetails(verifyResponse.data.data);
      } else {
        setError(verifyResponse.data.message || 'Pass verification failed');
      }
    } catch (err) {
      console.error('Full error object:', err);
      console.error('Error status:', err.response?.status);
      console.error('Error data:', err.response?.data);
      setError(err.response?.data?.message || 'Invalid QR code or pass not found');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      setLoading(true);
      
      if (!passNumber || !passDetails) {
        setError('Invalid pass details');
        return;
      }
      
      const response = await checkLogAPI.checkIn({
        passNumber: passNumber,
        checkInGate: gate
      });

      if (response.data.success) {
        alert('Visitor checked in successfully!');
        resetScanner();
      } else {
        setError(response.data.message || 'Check-in failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Check-in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setLoading(true);
      
      if (!passNumber || !passDetails) {
        setError('Invalid pass details');
        return;
      }
      
      const response = await checkLogAPI.checkOut({
        passNumber: passNumber,
        checkOutGate: gate
      });

      if (response.data.success) {
        alert('Visitor checked out successfully!');
        resetScanner();
      } else {
        setError(response.data.message || 'Check-out failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Check-out failed');
    } finally {
      setLoading(false);
    }
  };

  const resetScanner = async () => {
    setScanResult(null);
    setPassDetails(null);
    setPassNumber(null);
    setError('');
    setScanner(null);
    setManualInput('');
    hasInitialized.current = false;
  };

  const retryCamera = async () => {
    setScanResult(null);
    setPassDetails(null);
    setError('');
    setScanner(null);
    setManualInput('');
    hasInitialized.current = false;
    setCameraInitialized(false);
  };

  const requestCameraPermission = async () => {
    try {
      // Request camera permission explicitly
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      // Stop the stream immediately, we just wanted to request permission
      stream.getTracks().forEach(track => track.stop());
      // After permission is granted, retry camera
      setError('');
      retryCamera();
    } catch (err) {
      setError('Camera permission required. Please grant camera access in browser settings.');
      console.error('Permission request error:', err);
    }
  };

  const handleManualInput = async (e) => {
    e.preventDefault();
    if (!manualInput.trim()) {
      setError('Please enter a pass number');
      return;
    }

    const passNumber = manualInput.trim().toUpperCase();
    
    try {
      setLoading(true);
      setError('');
      await verifyAndDisplayPass(passNumber);
    } catch (err) {
      console.error('Manual input error:', err);
      setError(err.response?.data?.message || 'Failed to verify pass');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="qr-scanner-container">
      <h1>QR Code Scanner</h1>
      
      <div className="scanner-controls">
        <div className="control-group">
          <label>Action:</label>
          <select value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="check-in">Check-In</option>
            <option value="check-out">Check-Out</option>
          </select>
        </div>

        <div className="control-group">
          <label>Gate:</label>
          <select value={gate} onChange={(e) => setGate(e.target.value)}>
            <option value="Gate-1">Gate-1</option>
            <option value="Gate-2">Gate-2</option>
            <option value="Gate-3">Gate-3</option>
            <option value="Main Gate">Main Gate</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="error-section">
          <div className="error-message">{error}</div>
          {!cameraInitialized && (
            <button className="btn-retry" onClick={retryCamera}>
              Try Again
            </button>
          )}
        </div>
      )}

      {!passDetails ? (
        <>
          {/* Always render scanner element but hide when not initialized */}
          <div 
            id="qr-reader" 
            style={{ 
              width: '100%', 
              maxWidth: '500px', 
              margin: '0 auto',
              display: cameraInitialized ? 'block' : 'none'
            }}
          ></div>

          {cameraInitialized ? (
            <div className="scanner-section">
              <p>Point camera at QR code to scan</p>
            </div>
          ) : (
            <div className="fallback-section">
              <p className="fallback-title">Camera not available?</p>
              {error && error.includes('permission') ? (
                <>
                  <p className="fallback-subtitle">Camera access was denied.</p>
                  <p style={{ color: '#666', fontSize: '13px', marginBottom: '15px' }}>
                    You can use the manual entry below, or grant camera permission first:
                  </p>
                  <button className="btn-primary" onClick={requestCameraPermission} style={{ marginBottom: '15px' }}>
                    Grant Camera Permission
                  </button>
                </>
              ) : (
                <p className="fallback-subtitle">Enter pass number manually:</p>
              )}
              <form onSubmit={handleManualInput} className="manual-input-form">
                <input
                  type="text"
                  placeholder="Enter pass number (e.g., PASS001)"
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  className="manual-input"
                  disabled={loading}
                />
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Verifying...' : 'Verify Pass'}
                </button>
              </form>
              <button className="btn-secondary" onClick={retryCamera}>
                Try Camera Again
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="pass-details">
          <h2>Pass Details</h2>
          <div className="detail-row">
            <label>Pass Number:</label>
            <span>{passDetails.passNumber}</span>
          </div>
          <div className="detail-row">
            <label>Visitor:</label>
            <span>{passDetails.visitorId?.firstName} {passDetails.visitorId?.lastName}</span>
          </div>
          <div className="detail-row">
            <label>Email:</label>
            <span>{passDetails.visitorId?.email}</span>
          </div>
          <div className="detail-row">
            <label>Phone:</label>
            <span>{passDetails.visitorId?.phone}</span>
          </div>
          <div className="detail-row">
            <label>Purpose:</label>
            <span>{passDetails.visitorId?.purpose}</span>
          </div>
          <div className="detail-row">
            <label>Status:</label>
            <span className={`status-badge ${passDetails.status}`}>{passDetails.status}</span>
          </div>
          <div className="detail-row">
            <label>Valid Till:</label>
            <span>{new Date(passDetails.validUpto).toLocaleDateString()}</span>
          </div>

          <div className="action-buttons">
            {action === 'check-in' ? (
              <button className="btn-primary" onClick={handleCheckIn} disabled={loading}>
                {loading ? 'Processing...' : 'Confirm Check-In'}
              </button>
            ) : (
              <button className="btn-primary" onClick={handleCheckOut} disabled={loading}>
                {loading ? 'Processing...' : 'Confirm Check-Out'}
              </button>
            )}
            <button className="btn-secondary" onClick={resetScanner}>
              Scan Another
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
