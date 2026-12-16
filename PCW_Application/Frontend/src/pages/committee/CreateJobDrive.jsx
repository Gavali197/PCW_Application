import React, { useState, useEffect } from 'react';
import api from '../../API/axios';

const CreateJobDrive = () => {
  const [companies, setCompanies] = useState([]);
  const [formData, setFormData] = useState({
    companyId: '',
    jobRole: '',
    roleCategory: 'SDE',
    jobType: 'Full-time',
    ctc: '',
    deadline: '',
    minCgpa: '',
    maxBacklogs: '',
    branchesString: '',
    description: ''
  });

  const [selectionRounds, setSelectionRounds] = useState([
    { roundNumber: 1, roundName: '', roundType: 'OA', mode: 'Online', details: '' }
  ]);

  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get('/companies');
        setCompanies(res.data);
      } catch (err) {
        console.error('Failed to fetch companies', err);
      }
    };
    fetchCompanies();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Dynamic Rounds Handlers
  const addRound = () => {
    setSelectionRounds([
      ...selectionRounds,
      {
        roundNumber: selectionRounds.length + 1,
        roundName: '',
        roundType: 'Technical',
        mode: 'Online',
        details: ''
      }
    ]);
  };

  const updateRound = (index, field, value) => {
    const updated = [...selectionRounds];
    updated[index][field] = value;
    setSelectionRounds(updated);
  };

  const removeRound = (index) => {
    const filtered = selectionRounds
      .filter((_, i) => i !== index)
      .map((r, i) => ({ ...r, roundNumber: i + 1 }));
    setSelectionRounds(filtered);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanedRounds = selectionRounds
      .filter((r) => r.roundName.trim() !== '')
      .map((r, i) => ({
        roundNumber: i + 1,
        roundName: r.roundName.trim(),
        roundType: r.roundType,
        mode: r.mode,
        details: r.details.trim()
      }));

    const payload = {
      companyId: formData.companyId,
      jobRole: formData.jobRole,
      roleCategory: formData.roleCategory,
      jobType: formData.jobType,
      ctc: formData.ctc,
      deadline: formData.deadline,
      description: formData.description,
      eligibility: {
        minCgpa: Number(formData.minCgpa),
        maxBacklogs: Number(formData.maxBacklogs),
        allowedBranches: formData.branchesString.split(',').map((b) => b.trim()).filter((b) => b)
      },
      selectionRounds: cleanedRounds
    };

    try {
      await api.post('/jobs', payload);
      setMessage({ type: 'success', text: 'Job Drive created successfully!' });
      setFormData({
        companyId: '',
        jobRole: '',
        roleCategory: 'SDE',
        jobType: 'Full-time',
        ctc: '',
        deadline: '',
        minCgpa: '',
        maxBacklogs: '',
        branchesString: '',
        description: ''
      });
      setSelectionRounds([
        { roundNumber: 1, roundName: '', roundType: 'OA', mode: 'Online', details: '' }
      ]);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create job drive.'
      });
    }
  };

  const selectStyle = {
    width: '100%',
    padding: '10px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    background: '#fff'
  };

  return (
    <div className="card" style={{ maxWidth: '720px' }}>
      <h3>Post a New Job Drive</h3>

      {message.text && (
        <div className={`alert ${message.type}`} style={{ marginTop: '15px' }}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
        <div className="form-group">
          <label>Company</label>
          <select
            name="companyId"
            value={formData.companyId}
            onChange={handleChange}
            required
            style={selectStyle}
          >
            <option value="">Select a Company...</option>
            {companies.map((c) => (
              <option key={c._id} value={c._id}>
                {c.companyName}
              </option>
            ))}
          </select>
          {companies.length === 0 && (
            <small style={{ color: 'red' }}>You must add a company to the system first.</small>
          )}
        </div>

        <div className="admin-grid">
          <div className="form-group">
            <label>Job Role</label>
            <input
              type="text"
              name="jobRole"
              value={formData.jobRole}
              onChange={handleChange}
              placeholder="e.g., Web Developer, ML Engineer"
              required
            />
          </div>
          <div className="form-group">
            <label>CTC Details</label>
            <input
              type="text"
              name="ctc"
              value={formData.ctc}
              onChange={handleChange}
              required
              placeholder="e.g., 8.5 LPA"
            />
          </div>
        </div>

        <div className="admin-grid">
          <div className="form-group">
            <label>Role Category</label>
            <select
              name="roleCategory"
              value={formData.roleCategory}
              onChange={handleChange}
              style={selectStyle}
            >
              <option value="SDE">SDE</option>
              <option value="Web">Web Developer</option>
              <option value="ML">ML / AI</option>
              <option value="HR">HR</option>
              <option value="Data">Data / Analytics</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="form-group">
            <label>Job Type</label>
            <select
              name="jobType"
              value={formData.jobType}
              onChange={handleChange}
              style={selectStyle}
            >
              <option value="Full-time">Full-time</option>
              <option value="Internship">Internship</option>
            </select>
          </div>
        </div>

        <h4>Eligibility Criteria (The Policy Lock)</h4>
        <div className="admin-grid">
          <div className="form-group">
            <label>Minimum CGPA</label>
            <input
              type="number"
              step="0.01"
              name="minCgpa"
              value={formData.minCgpa}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Maximum Active Backlogs</label>
            <input
              type="number"
              name="maxBacklogs"
              value={formData.maxBacklogs}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Allowed Branches (Comma separated)</label>
          <input
            type="text"
            name="branchesString"
            value={formData.branchesString}
            onChange={handleChange}
            required
            placeholder="e.g., BTech CS, MSc ICT, MCA"
          />
        </div>

        {/* DYNAMIC HIRING ROUNDS BUILDER */}
        <h4 style={{ marginTop: '20px', marginBottom: '10px' }}>Hiring Rounds Process</h4>
        {selectionRounds.map((round, idx) => (
          <div
            key={idx}
            style={{
              border: '1px solid #e2e8f0',
              borderRadius: '6px',
              padding: '12px',
              marginBottom: '12px',
              backgroundColor: '#f8fafc'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <strong>Round {idx + 1}</strong>
              {selectionRounds.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeRound(idx)}
                  style={{
                    background: '#fee2e2',
                    color: '#dc2626',
                    border: 'none',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    cursor: 'pointer'
                  }}
                >
                  Remove
                </button>
              )}
            </div>

            <div className="form-group">
              <label>Round Name</label>
              <input
                type="text"
                value={round.roundName}
                onChange={(e) => updateRound(idx, 'roundName', e.target.value)}
                placeholder="e.g., Online Assessment / ML Technical / HR Round"
                required
              />
            </div>

            <div className="admin-grid">
              <div className="form-group">
                <label>Round Type</label>
                <select
                  value={round.roundType}
                  onChange={(e) => updateRound(idx, 'roundType', e.target.value)}
                  style={selectStyle}
                >
                  <option value="OA">Online Assessment (OA)</option>
                  <option value="Technical">Technical</option>
                  <option value="ML">ML</option>
                  <option value="HM">Hiring Manager</option>
                  <option value="HR">HR</option>
                </select>
              </div>
              <div className="form-group">
                <label>Mode</label>
                <select
                  value={round.mode}
                  onChange={(e) => updateRound(idx, 'mode', e.target.value)}
                  style={selectStyle}
                >
                  <option value="Online">Online</option>
                  <option value="In-person">In-person</option>
                  <option value="TBD">TBD</option>
                </select>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Round Details / Topics</label>
              <input
                type="text"
                value={round.details}
                onChange={(e) => updateRound(idx, 'details', e.target.value)}
                placeholder="e.g., DSA, Aptitude, ML basics, System Design..."
              />
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addRound}
          className="btn-secondary"
          style={{ marginBottom: '15px' }}
        >
          + Add Round
        </button>

        <div className="form-group">
          <label>Job Description & Additional Requirements</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows="4"
            placeholder="Enter the detailed job description and required skills..."
            style={{
              width: '100%',
              padding: '10px',
              border: '1px solid #ccc',
              borderRadius: '4px',
              resize: 'vertical'
            }}
          />
        </div>

        <div className="form-group">
          <label>Application Deadline</label>
          <input
            type="datetime-local"
            name="deadline"
            value={formData.deadline}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn-primary" style={{ marginTop: '15px' }}>
          Publish Job Drive
        </button>
      </form>
    </div>
  );
};

export default CreateJobDrive;