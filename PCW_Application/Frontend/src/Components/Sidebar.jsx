import React from 'react';
import './Sidebar.css';
import NotificationBell from './NotificationBell';

const DEFAULT_AVATAR = 'https://cdn-icons-png.flaticon.com/512/149/149071.png';

const Sidebar = ({ role, menuItems, activeTab, setActiveTab, user, onLogout }) => {
  const safeRole = role || 'Student';

  return (
    <aside className="modern-sidebar">
      {/* Brand Header */}
      <div className="sidebar-header">
        <h2>Placement Portal</h2>
        <span className={`role-badge ${safeRole.toLowerCase().replace(/\s+/g, '-')}`}>
          {safeRole}
        </span>
      </div>

      {/* Dynamic Navigation Links */}
      <nav className="sidebar-nav">
        {(menuItems || []).map((item) => (
          <button
            key={item.id}
            type="button"
            className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => setActiveTab(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* User Profile Widget & Logout */}
      <div className="sidebar-footer">
        <div className="user-profile-widget">
          <img
            src={user?.profilePicUrl || DEFAULT_AVATAR}
            onError={(e) => {
              e.currentTarget.src = DEFAULT_AVATAR;
            }}
            alt="Profile"
            className="sidebar-pic"
          />
          <div className="user-info">
            <p className="user-name">{user?.fullName || 'Complete Profile'}</p>
            <p className="user-email">{user?.email}</p>
          </div>
          <NotificationBell />
        </div>

        <button type="button" className="logout-btn" onClick={onLogout}>
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;