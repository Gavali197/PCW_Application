import React, { useState, useContext, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import api from '../../API/axios';

import Sidebar from '../../components/Sidebar';
import ProfileView from './ProfileView'; // Keep your existing profile component import
import JobBoard from './JobBoard';
import MyApplications from './MyApplications';
import Settings from '../common/Settings';
import './Dashboard.css';
import DiscussionForum from '../common/DiscussionForum';

const StudentDashboard = () => {
  const { logout } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('profile');
  const [userDetails, setUserDetails] = useState(null);

  // Fetch user info (fullName, email, profilePicUrl) for the Sidebar widget
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get('/settings');
        setUserDetails(res.data.user);
      } catch (err) {
        console.error('Failed to load user info', err);
      }
    };
    fetchUser();
  }, []);

  const menuItems = [
    { id: 'profile', label: 'My Profile', icon: '👤' },
    { id: 'jobs', label: 'Job Board', icon: '💼' },
    { id: 'applications', label: 'My Applications', icon: '📄' },
    { id: 'discussions', label: 'Discussion & Blogs', icon: '💬' },
    { id: 'settings', label: 'Account Settings', icon: '⚙️' }
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f1f5f9' }}>
      <Sidebar
        role="Student"
        menuItems={menuItems}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={userDetails}
        onLogout={logout}
      />

      <main style={{ flex: 1, padding: '30px', height: '100vh', overflowY: 'auto' }}>
        <header
          className="content-header"
          style={{ marginBottom: '25px', borderBottom: '2px solid #e2e8f0', paddingBottom: '15px' }}
        >
          <h1 style={{ margin: 0, color: '#0f172a', fontSize: '24px' }}>
            {activeTab === 'profile' && 'Profile Status'}
            {activeTab === 'jobs' && 'Job Board'}
            {activeTab === 'applications' && 'My Applications'}
            {activeTab === 'discussions' && 'Interview Experiences & Discussions'}
            {activeTab === 'settings' && 'Profile & Security Settings'}
          </h1>
        </header>

        <div className="content-body">
          {activeTab === 'profile' && <ProfileView />}
          {activeTab === 'jobs' && <JobBoard />}
          {activeTab === 'applications' && <MyApplications />}
          {activeTab === 'discussions' && <DiscussionForum />}
          {activeTab === 'settings' && <Settings />}
        </div>
      </main>
    </div>
  );
};

export default StudentDashboard;