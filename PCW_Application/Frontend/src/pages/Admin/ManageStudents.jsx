import React, { useState, useEffect } from 'react';
import api from '../../API/axios';
import './Admin.css';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalMode, setModalMode] = useState(''); // 'view' | 'edit' | ''
  const [selectedDetails, setSelectedDetails] = useState(null); // { profile, applications }
  const [editForm, setEditForm] = useState({});

  const fetchStudents = async () => {
    try {
      const res = await api.get('/profiles');
      const data = Array.isArray(res.data) ? res.data : (res.data.data || []);
      setStudents(data);
    } catch (err) {
      console.error('Failed to fetch students', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const openView = async (profileId) => {
    try {
      const res = await api.get(`/profiles/${profileId}/details`);
      setSelectedDetails(res.data);
      setModalMode('view');
    } catch (err) {
      alert('Failed to load full student details.');
    }
  };

  const openEdit = (profile) => {
    setSelectedDetails({ profile });
    setEditForm({
      enrollmentNo: profile.enrollmentNo || '',
      branch: profile.branch || '',
      cgpa: profile.cgpa ?? 0,
      activeBacklogs: profile.activeBacklogs ?? 0,
      verificationStatus: profile.verificationStatus || 'Pending',
      isPlaced: Boolean(profile.isPlaced)
    });
    setModalMode('edit');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/profiles/${selectedDetails.profile._id}`, {
        ...editForm,
        cgpa: Number(editForm.cgpa),
        activeBacklogs: Number(editForm.activeBacklogs)
      });
      setModalMode('');
      fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update student');
    }
  };

  const handleDelete = async (profileId) => {
    if (!window.confirm('Delete this student, their profile, and all their job applications?')) return;
    try {
      await api.delete(`/profiles/${profileId}`);
      fetchStudents();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete student');
    }
  };

  if (loading) return <div>Loading student records...</div>;

  return (
    <div className="card table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            <th>Enrollment</th>
            <th>Name / Email</th>
            <th>Branch</th>
            <th>CGPA / Backlogs</th>
            <th>Status</th>
            <th>Placement</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>No students found.</td></tr>
          ) : (
            students.map((s) => (
              <tr key={s._id}>
                <td><strong>{s.enrollmentNo}</strong></td>
                <td>
                  {s.userId?.fullName || 'N/A'}
                  <br />
                  <small style={{ color: '#64748b' }}>{s.userId?.email}</small>
                </td>
                <td>{s.branch}</td>
                <td>{s.cgpa} / {s.activeBacklogs}</td>
                <td>
                  <span className={`status-badge ${s.verificationStatus?.toLowerCase()}`}>
                    {s.verificationStatus}
                  </span>
                </td>
                <td>{s.isPlaced ? 'Placed 🎓' : 'Looking'}</td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn-secondary" onClick={() => openView(s._id)}>Show</button>
                    <button className="btn-secondary" style={{ color: '#2563eb', borderColor: '#2563eb' }} onClick={() => openEdit(s)}>Edit</button>
                    <button className="btn-secondary" style={{ color: '#dc2626', borderColor: '#dc2626' }} onClick={() => handleDelete(s._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* VIEW FULL STUDENT DETAILS + APPLIED JOBS MODAL */}
      {modalMode === 'view' && selectedDetails?.profile && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '750px', maxHeight: '85vh', overflowY: 'auto' }}>
            <div className="flex-between" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '15px' }}>
              <h3 style={{ margin: 0 }}>
                {selectedDetails.profile.userId?.fullName || 'Student'} ({selectedDetails.profile.enrollmentNo})
              </h3>
              <button onClick={() => setModalMode('')} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>✖</button>
            </div>

            <h4 style={{ marginBottom: '8px' }}>Academic & Contact Profile</h4>
            <div className="admin-grid" style={{ background: '#f8fafc', padding: '12px', borderRadius: '6px', marginBottom: '20px' }}>
              <p><strong>Email:</strong> {selectedDetails.profile.userId?.email || 'N/A'}</p>
              <p><strong>Phone:</strong> {selectedDetails.profile.phone || selectedDetails.profile.userId?.phone || 'N/A'}</p>
              <p><strong>Branch:</strong> {selectedDetails.profile.branch}</p>
              <p><strong>CGPA / Last Sem:</strong> {selectedDetails.profile.cgpa} / {selectedDetails.profile.lastSemCgpa ?? 'N/A'}</p>
              <p><strong>10th / 12th %:</strong> {selectedDetails.profile.tenthPercentage ?? 'N/A'}% / {selectedDetails.profile.twelfthPercentage ?? 'N/A'}%</p>
              <p><strong>Backlogs:</strong> {selectedDetails.profile.activeBacklogs}</p>
              <p><strong>Status:</strong> {selectedDetails.profile.verificationStatus} ({selectedDetails.profile.isPlaced ? 'Placed' : 'Unplaced'})</p>
              <p>
                <strong>Resume:</strong>{' '}
                {selectedDetails.profile.resumeUrl ? (
                  <a href={selectedDetails.profile.resumeUrl} target="_blank" rel="noopener noreferrer">View Resume ↗</a>
                ) : 'Not uploaded'}
              </p>
            </div>

            <h4 style={{ marginBottom: '8px' }}>Applied Jobs ({selectedDetails.applications?.length || 0})</h4>
            {!selectedDetails.applications || selectedDetails.applications.length === 0 ? (
              <p style={{ color: '#64748b' }}>This student has not applied to any jobs yet.</p>
            ) : (
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Company</th>
                    <th>Role</th>
                    <th>CTC</th>
                    <th>Applied On</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedDetails.applications.map((app) => (
                    <tr key={app._id}>
                      <td>{app.driveId?.companyId?.companyName || 'N/A'}</td>
                      <td>{app.driveId?.jobRole || 'N/A'}</td>
                      <td>{app.driveId?.ctc || 'N/A'}</td>
                      <td>{new Date(app.appliedOn || app.createdAt).toLocaleDateString()}</td>
                      <td><span className={`status-badge ${app.status?.toLowerCase()}`}>{app.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* EDIT STUDENT MODAL */}
      {modalMode === 'edit' && selectedDetails?.profile && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '500px' }}>
            <div className="flex-between" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '15px' }}>
              <h3 style={{ margin: 0 }}>Edit Student Profile</h3>
              <button onClick={() => setModalMode('')} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>✖</button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label>Enrollment Number</label>
                <input type="text" value={editForm.enrollmentNo} onChange={(e) => setEditForm({ ...editForm, enrollmentNo: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Branch</label>
                <input type="text" value={editForm.branch} onChange={(e) => setEditForm({ ...editForm, branch: e.target.value })} required />
              </div>
              <div className="admin-grid">
                <div className="form-group">
                  <label>CGPA</label>
                  <input type="number" step="0.01" value={editForm.cgpa} onChange={(e) => setEditForm({ ...editForm, cgpa: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Active Backlogs</label>
                  <input type="number" value={editForm.activeBacklogs} onChange={(e) => setEditForm({ ...editForm, activeBacklogs: e.target.value })} required />
                </div>
              </div>
              <div className="admin-grid">
                <div className="form-group">
                  <label>Verification Status</label>
                  <select value={editForm.verificationStatus} onChange={(e) => setEditForm({ ...editForm, verificationStatus: e.target.value })} style={{ width: '100%', padding: '8px' }}>
                    <option value="Pending">Pending</option>
                    <option value="Verified">Verified</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Placement Status</label>
                  <select value={String(editForm.isPlaced)} onChange={(e) => setEditForm({ ...editForm, isPlaced: e.target.value === 'true' })} style={{ width: '100%', padding: '8px' }}>
                    <option value="false">Actively Looking</option>
                    <option value="true">Placed</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '12px' }}>Save Student</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageStudents;