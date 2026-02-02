import React, { useState } from 'react';
import { useNavigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import '../styles/DashboardLayout.css';

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getMenuItems = () => {
    if (!user) return [];
    
    const menuItems = {
      admin: [
        { label: 'Dashboard', path: '/dashboard/admin' },
        { label: 'Users', path: '/users' },
        { label: 'Visitors', path: '/visitors' },
        { label: 'Appointments', path: '/appointments' },
        { label: 'Passes', path: '/passes' },
        { label: 'Check Logs', path: '/check-logs' },
        { label: 'Reports', path: '/reports' }
      ],
      security: [
        { label: 'Dashboard', path: '/dashboard/security' },
        { label: 'Issue Pass', path: '/issue-pass' },
        { label: 'QR Scanner', path: '/qr-scanner' },
        { label: 'Check Logs', path: '/check-logs' },
        { label: 'Reports', path: '/reports' }
      ],
      employee: [
        { label: 'Dashboard', path: '/dashboard/employee' },
        { label: 'Invite Visitor', path: '/visitor-registration' },
        { label: 'Appointments', path: '/appointments' },
        { label: 'My Visitors', path: '/visitors' }
      ],
      visitor: [
        { label: 'Dashboard', path: '/dashboard/visitor' },
        { label: 'Register', path: '/visitor-registration' },
        { label: 'My Appointments', path: '/appointments' },
        { label: 'My Passes', path: '/passes' }
      ]
    };

    return menuItems[user.role] || [];
  };

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <div className="navbar-brand">
          <h2>Visitor Pass Management</h2>
        </div>

        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          ☰
        </button>

        <div className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
          <ul className="nav-items">
            {getMenuItems().map((item, idx) => (
              <li key={idx}>
                <a href={item.path} onClick={() => setMenuOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="nav-right">
            <span className="user-info">{user?.fullName} ({user?.role})</span>
            <button className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <div className="page-content">
        <Outlet />
      </div>

      <footer className="footer">
        <p>&copy; 2026 Visitor Pass Management System. All rights reserved.</p>
      </footer>
    </div>
  );
}
