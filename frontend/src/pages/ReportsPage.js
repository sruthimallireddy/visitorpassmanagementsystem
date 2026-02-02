import React, { useState, useEffect } from 'react';
import { checkLogAPI, reportAPI, visitorAPI } from '../services/api';
import '../styles/Reports.css';

const ReportsPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [dashboardStats, setDashboardStats] = useState(null);
  const [dailyStats, setDailyStats] = useState([]);
  const [topVisitors, setTopVisitors] = useState([]);
  const [employeeStats, setEmployeeStats] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchDashboardStats();
    } else if (activeTab === 'daily') {
      fetchDailyStats();
    } else if (activeTab === 'topVisitors') {
      fetchTopVisitors();
    } else if (activeTab === 'employeeStats') {
      fetchEmployeeStats();
    }
  }, [activeTab]);

  const fetchDashboardStats = async () => {
    setLoading(true);
    try {
      const response = await reportAPI.getDashboardStats();
      setDashboardStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDailyStats = async () => {
    setLoading(true);
    try {
      const response = await reportAPI.getDailyStats(7);
      setDailyStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch daily stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTopVisitors = async () => {
    setLoading(true);
    try {
      const response = await reportAPI.getTopVisitors(10);
      setTopVisitors(response.data.data);
    } catch (error) {
      console.error('Failed to fetch top visitors:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeStats = async () => {
    setLoading(true);
    try {
      const response = await reportAPI.getEmployeeStats();
      setEmployeeStats(response.data.data);
    } catch (error) {
      console.error('Failed to fetch employee stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExportVisitors = async () => {
    try {
      const response = await reportAPI.exportVisitors(dateRange);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'visitors_report.xlsx');
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const handleExportCheckLogs = async () => {
    try {
      const response = await reportAPI.exportCheckLogs(dateRange);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'check_logs_report.xlsx');
      document.body.appendChild(link);
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  return (
    <div className="reports-container">
      <h2>Reports & Analytics</h2>

      <div className="tabs">
        <button
          className={`tab-button ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          Dashboard
        </button>
        <button
          className={`tab-button ${activeTab === 'daily' ? 'active' : ''}`}
          onClick={() => setActiveTab('daily')}
        >
          Daily Stats
        </button>
        <button
          className={`tab-button ${activeTab === 'topVisitors' ? 'active' : ''}`}
          onClick={() => setActiveTab('topVisitors')}
        >
          Top Visitors
        </button>
        <button
          className={`tab-button ${activeTab === 'employeeStats' ? 'active' : ''}`}
          onClick={() => setActiveTab('employeeStats')}
        >
          Employee Stats
        </button>
        <button
          className={`tab-button ${activeTab === 'export' ? 'active' : ''}`}
          onClick={() => setActiveTab('export')}
        >
          Export
        </button>
      </div>

      <div className="tab-content">
        {activeTab === 'dashboard' && dashboardStats && (
          <div className="dashboard-stats">
            <div className="stat-card">
              <h3>Total Visitors</h3>
              <p className="stat-value">{dashboardStats.totalVisitors}</p>
            </div>
            <div className="stat-card">
              <h3>Total Appointments</h3>
              <p className="stat-value">{dashboardStats.totalAppointments}</p>
            </div>
            <div className="stat-card">
              <h3>Total Passes</h3>
              <p className="stat-value">{dashboardStats.totalPasses}</p>
            </div>
            <div className="stat-card active">
              <h3>Active Visitors</h3>
              <p className="stat-value">{dashboardStats.activeVisitors}</p>
            </div>
            <div className="stat-card">
              <h3>Pending Appointments</h3>
              <p className="stat-value">{dashboardStats.pendingAppointments}</p>
            </div>
            <div className="stat-card">
              <h3>Approved Appointments</h3>
              <p className="stat-value">{dashboardStats.approvedAppointments}</p>
            </div>
          </div>
        )}

        {activeTab === 'daily' && (
          <div className="daily-stats">
            <div style={{ marginBottom: '15px' }}>
              <input 
                type="text" 
                placeholder="Search by date..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
                style={{ width: '300px' }}
              />
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Check-Ins</th>
                  <th>Check-Outs</th>
                </tr>
              </thead>
              <tbody>
                {dailyStats.filter(stat => 
                  !searchTerm || stat.date.includes(searchTerm)
                ).map((stat, index) => (
                  <tr key={index}>
                    <td>{stat.date}</td>
                    <td>{stat.checkIns}</td>
                    <td>{stat.checkOuts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'topVisitors' && (
          <div className="top-visitors">
            <div style={{ marginBottom: '15px' }}>
              <input 
                type="text" 
                placeholder="Search by visitor name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
                style={{ width: '300px' }}
              />
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Visitor</th>
                  <th>Visit Count</th>
                </tr>
              </thead>
              <tbody>
                {topVisitors.filter(visitor => 
                  !searchTerm || 
                  (visitor.visitor?.firstName + ' ' + visitor.visitor?.lastName).toLowerCase().includes(searchTerm.toLowerCase())
                ).map((visitor, index) => (
                  <tr key={index}>
                    <td>{visitor.visitor?.firstName} {visitor.visitor?.lastName}</td>
                    <td>{visitor.visitCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'employeeStats' && (
          <div className="employee-stats">
            <div style={{ marginBottom: '15px' }}>
              <input 
                type="text" 
                placeholder="Search by employee name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="search-input"
                style={{ width: '300px' }}
              />
            </div>
            <table className="table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Visitors Hosted</th>
                </tr>
              </thead>
              <tbody>
                {employeeStats.filter(emp => 
                  !searchTerm || emp.employee?.fullName?.toLowerCase().includes(searchTerm.toLowerCase())
                ).map((emp, index) => (
                  <tr key={index}>
                    <td>{emp.employee?.fullName}</td>
                    <td>{emp.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'export' && (
          <div className="export-section">
            <div className="export-card">
              <h3>Export Visitors Report</h3>
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                />
              </div>
              <button className="btn-primary" onClick={handleExportVisitors}>
                Export to Excel
              </button>
            </div>

            <div className="export-card">
              <h3>Export Check-In/Out Report</h3>
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={dateRange.startDate}
                  onChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={dateRange.endDate}
                  onChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                />
              </div>
              <button className="btn-primary" onClick={handleExportCheckLogs}>
                Export to Excel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
