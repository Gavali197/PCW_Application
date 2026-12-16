import React, { useState, useEffect } from 'react';
import api from '../../API/axios';
import './Admin.css';

const ManageJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [modalMode, setModalMode] = useState(''); // 'view' | 'edit' | ''
  const [editForm, setEditForm] = useState({});

  const fetchJobs = async () => {
    try {
      const res = await api.get('/jobs');
      setJobs(res.data);
    } catch (err) {
      console.error('Failed to fetch jobs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const openView = (job) => {
    setSelectedJob(job);
    setModalMode('view');
  };

  const openEdit = (job) => {
    setSelectedJob(job);
    setEditForm({
      jobRole: job.jobRole || '',
      ctc: job.ctc || '',
      deadline: job.deadline ? new Date(job.deadline).toISOString().slice(0, 16) : '',
      description: job.description || '',
      minCgpa: job.eligibility?.minCgpa ?? 0,
      maxBacklogs: job.eligibility?.maxBacklogs ?? 0,
      branchesString: (job.eligibility?.allowedBranches || []).join(', ')
    });
    setModalMode('edit');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        jobRole: editForm.jobRole,
        ctc: editForm.ctc,
        deadline: editForm.deadline,
        description: editForm.description,
        eligibility: {
          minCgpa: Number(editForm.minCgpa),
          maxBacklogs: Number(editForm.maxBacklogs),
          allowedBranches: editForm.branchesString.split(',').map((b) => b.trim()).filter(Boolean)
        }
      };
      await api.put(`/jobs/${selectedJob._id}`, payload);
      setModalMode('');
      fetchJobs();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update job');
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job drive and all its applications?')) return;
    try {
      await api.delete(`/jobs/${jobId}`);
      fetchJobs();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete job');
    }
  };

  if (loading) return <div>Loading job drives...</div>;

  return (
    <div className="card table-responsive">
      <table className="data-table">
        <thead>
          <tr>
            <th>Company</th>
            <th>Job Role</th>
            <th>CTC</th>
            <th>Min CGPA / Backlogs</th>
            <th>Deadline</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {jobs.length === 0 ? (
            <tr><td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>No job drives listed.</td></tr>
          ) : (
            jobs.map((job) => (
              <tr key={job._id}>
                <td><strong>{job.companyId?.companyName || 'N/A'}</strong></td>
                <td>{job.jobRole}</td>
                <td>{job.ctc}</td>
                <td>{job.eligibility?.minCgpa ?? 0} CGPA / {job.eligibility?.maxBacklogs ?? 0} Backlogs</td>
                <td>{new Date(job.deadline).toLocaleDateString()}</td>
                <td>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button className="btn-secondary" onClick={() => openView(job)}>Show</button>
                    <button className="btn-secondary" style={{ color: '#2563eb', borderColor: '#2563eb' }} onClick={() => openEdit(job)}>Edit</button>
                    <button className="btn-secondary" style={{ color: '#dc2626', borderColor: '#dc2626' }} onClick={() => handleDelete(job._id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* VIEW MODAL */}
      {modalMode === 'view' && selectedJob && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="flex-between" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '15px' }}>
              <h3 style={{ margin: 0 }}>{selectedJob.companyId?.companyName} — {selectedJob.jobRole}</h3>
              <button onClick={() => setModalMode('')} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>✖</button>
            </div>
            <p><strong>CTC:</strong> {selectedJob.ctc}</p>
            <p><strong>Deadline:</strong> {new Date(selectedJob.deadline).toLocaleString()}</p>
            <p><strong>Eligibility:</strong> Min CGPA {selectedJob.eligibility?.minCgpa}, Max Backlogs {selectedJob.eligibility?.maxBacklogs}</p>
            <p><strong>Allowed Branches:</strong> {(selectedJob.eligibility?.allowedBranches || []).join(', ')}</p>
            <p><strong>Posted By:</strong> {selectedJob.createdBy?.fullName || selectedJob.createdBy?.email || 'N/A'}</p>
            <div style={{ marginTop: '12px', background: '#f8fafc', padding: '12px', borderRadius: '6px' }}>
              <strong>Description:</strong>
              <p style={{ whiteSpace: 'pre-wrap', margin: '6px 0 0 0' }}>{selectedJob.description || 'No description provided.'}</p>
            </div>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {modalMode === 'edit' && selectedJob && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="flex-between" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '12px', marginBottom: '15px' }}>
              <h3 style={{ margin: 0 }}>Edit Job Drive</h3>
              <button onClick={() => setModalMode('')} style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}>✖</button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="admin-grid">
                <div className="form-group">
                  <label>Job Role</label>
                  <input type="text" value={editForm.jobRole} onChange={(e) => setEditForm({ ...editForm, jobRole: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>CTC</label>
                  <input type="text" value={editForm.ctc} onChange={(e) => setEditForm({ ...editForm, ctc: e.target.value })} required />
                </div>
              </div>
              <div className="admin-grid">
                <div className="form-group">
                  <label>Min CGPA</label>
                  <input type="number" step="0.01" value={editForm.minCgpa} onChange={(e) => setEditForm({ ...editForm, minCgpa: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Max Backlogs</label>
                  <input type="number" value={editForm.maxBacklogs} onChange={(e) => setEditForm({ ...editForm, maxBacklogs: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Allowed Branches (comma separated)</label>
                <input type="text" value={editForm.branchesString} onChange={(e) => setEditForm({ ...editForm, branchesString: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Deadline</label>
                <input type="datetime-local" value={editForm.deadline} onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea rows="4" value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} style={{ width: '100%', padding: '8px' }} />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '10px' }}>Save Changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageJobs;