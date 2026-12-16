// import React, { useState, useEffect } from 'react';
// import api from '../../API/axios';

// const CreateJobDrive = () => {
//   const [companies, setCompanies] = useState([]);
//   const [formData, setFormData] = useState({
//     companyId: '',
//     jobRole: '',
//     ctc: '',
//     deadline: '',
//     minCgpa: '',
//     maxBacklogs: '',
//     branchesString: '', 
//     description: '' // Added description field
//   });
//   const [message, setMessage] = useState({ type: '', text: '' });

//   useEffect(() => {
//     const fetchCompanies = async () => {
//       try {
//         const res = await api.get('/companies');
//         setCompanies(res.data);
//       } catch (err) {
//         console.error('Failed to fetch companies', err);
//       }
//     };
//     fetchCompanies();
//   }, []);

//   const handleChange = (e) => {
//     setFormData({ ...formData, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
    
//     // Transform flat state into the nested structure the backend expects
//     const payload = {
//       companyId: formData.companyId,
//       jobRole: formData.jobRole,
//       ctc: formData.ctc,
//       deadline: formData.deadline,
//       description: formData.description, // Added to payload
//       eligibility: {
//         minCgpa: Number(formData.minCgpa),
//         maxBacklogs: Number(formData.maxBacklogs),
//         // Split string by comma, remove whitespace, filter out empty strings
//         allowedBranches: formData.branchesString.split(',').map(b => b.trim()).filter(b => b)
//       }
//     };

//     try {
//       await api.post('/jobs', payload);
//       setMessage({ type: 'success', text: 'Job Drive created successfully!' });
//       // Reset form
//       setFormData({
//         companyId: '', jobRole: '', ctc: '', deadline: '', minCgpa: '', maxBacklogs: '', branchesString: '', description: ''
//       });
//     } catch (err) {
//       setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to create job drive.' });
//     }
//   };

//   return (
//     <div className="card" style={{ maxWidth: '600px' }}>
//       <h3>Post a New Job Drive</h3>
      
//       {message.text && (
//         <div className={`alert ${message.type}`} style={{ marginTop: '15px' }}>
//           {message.text}
//         </div>
//       )}

//       <form onSubmit={handleSubmit} style={{ marginTop: '20px' }}>
//         <div className="form-group">
//           <label>Company</label>
//           <select 
//             name="companyId" 
//             value={formData.companyId} 
//             onChange={handleChange} 
//             required 
//             style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px' }}
//           >
//             <option value="">Select a Company...</option>
//             {companies.map(c => (
//               <option key={c._id} value={c._id}>{c.companyName}</option>
//             ))}
//           </select>
//           {companies.length === 0 && (
//             <small style={{ color: 'red' }}>You must add a company to the system first.</small>
//           )}
//         </div>

//         <div className="admin-grid">
//           <div className="form-group">
//             <label>Job Role</label>
//             <input type="text" name="jobRole" value={formData.jobRole} onChange={handleChange} required />
//           </div>
//           <div className="form-group">
//             <label>CTC Details</label>
//             <input type="text" name="ctc" value={formData.ctc} onChange={handleChange} required placeholder="e.g., 8.5 LPA" />
//           </div>
//         </div>

//         <h4>Eligibility Criteria (The Policy Lock)</h4>
//         <div className="admin-grid">
//           <div className="form-group">
//             <label>Minimum CGPA</label>
//             <input type="number" step="0.01" name="minCgpa" value={formData.minCgpa} onChange={handleChange} required />
//           </div>
//           <div className="form-group">
//             <label>Maximum Active Backlogs</label>
//             <input type="number" name="maxBacklogs" value={formData.maxBacklogs} onChange={handleChange} required />
//           </div>
//         </div>

//         <div className="form-group">
//           <label>Allowed Branches (Comma separated)</label>
//           <input 
//             type="text" 
//             name="branchesString" 
//             value={formData.branchesString} 
//             onChange={handleChange} 
//             required 
//             placeholder="e.g., BTech CS, MSc ICT, MCA" 
//           />
//         </div>

//         {/* NEW DESCRIPTION FIELD */}
//         <div className="form-group">
//           <label>Job Description & Additional Requirements</label>
//           <textarea 
//             name="description" 
//             value={formData.description} 
//             onChange={handleChange} 
//             required 
//             rows="5"
//             placeholder="Enter the detailed job description, required skills, and interview process..."
//             style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', resize: 'vertical' }}
//           />
//         </div>

//         <div className="form-group">
//           <label>Application Deadline</label>
//           <input type="datetime-local" name="deadline" value={formData.deadline} onChange={handleChange} required />
//         </div>

//         <button type="submit" className="btn-primary" style={{ marginTop: '15px' }}>
//           Publish Job Drive
//         </button>
//       </form>
//     </div>
//   );
// };

// export default CreateJobDrive;


import React, { useState, useEffect } from 'react';
import api from '../../API/axios';
import './CreateJobDrive.css';

const COMMON_BRANCHES = [
  'BTech CS',
  'BTech IT',
  'MSc ICT',
  'MCA',
  'BCA',
  'BSc IT',
];

const INITIAL_FORM = {
  companyId: '',
  jobRole: '',
  ctc: '',
  deadline: '',
  minCgpa: '',
  maxBacklogs: '',
  branchesString: '',
  description: '',
};

const CreateJobDrive = () => {
  const [companies, setCompanies] = useState([]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const res = await api.get('/companies');
        setCompanies(res.data || []);
      } catch (err) {
        console.error('Failed to fetch companies', err);
      }
    };
    fetchCompanies();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Toggle common branch names in/out of the comma-separated input
  const handleToggleBranch = (branch) => {
    const currentList = formData.branchesString
      .split(',')
      .map((b) => b.trim())
      .filter(Boolean);

    const exists = currentList.some(
      (b) => b.toLowerCase() === branch.toLowerCase()
    );

    const updatedList = exists
      ? currentList.filter((b) => b.toLowerCase() !== branch.toLowerCase())
      : [...currentList, branch];

    setFormData((prev) => ({
      ...prev,
      branchesString: updatedList.join(', '),
    }));
  };

  const selectedBranchesLower = formData.branchesString
    .split(',')
    .map((b) => b.trim().toLowerCase())
    .filter(Boolean);

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setMessage({ type: '', text: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setSubmitting(true);

    const payload = {
      companyId: formData.companyId,
      jobRole: formData.jobRole.trim(),
      ctc: formData.ctc.trim(),
      deadline: formData.deadline,
      description: formData.description.trim(),
      eligibility: {
        minCgpa: Number(formData.minCgpa),
        maxBacklogs: Number(formData.maxBacklogs),
        allowedBranches: formData.branchesString
          .split(',')
          .map((b) => b.trim())
          .filter(Boolean),
      },
    };

    try {
      await api.post('/jobs', payload);
      setMessage({ type: 'success', text: 'Job Drive created and published successfully!' });
      setFormData(INITIAL_FORM);
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to create job drive.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cjd-card">
      <div className="cjd-header">
        <h3>Post a New Job Drive</h3>
        <p>
          Configure role details, eligibility policy locks, and application deadline for students.
        </p>
      </div>

      {message.text && (
        <div className={`cjd-alert ${message.type}`}>
          <span>{message.text}</span>
          <button
            type="button"
            className="cjd-alert-close"
            onClick={() => setMessage({ type: '', text: '' })}
            aria-label="Dismiss alert"
          >
            ✖
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Section 1: Company & Role Information */}
        <div className="cjd-section">
          <div className="cjd-section-title">1. Company & Role Details</div>

          <div className="cjd-grid">
            <div className="cjd-field">
              <label htmlFor="cjd-company">
                Recruiting Company <span className="cjd-req">*</span>
              </label>
              <select
                id="cjd-company"
                name="companyId"
                className="cjd-select"
                value={formData.companyId}
                onChange={handleChange}
                required
              >
                <option value="">Select a Company...</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.companyName}
                  </option>
                ))}
              </select>
              {companies.length === 0 && (
                <small className="cjd-hint warning">
                  No companies found. Add a company in Company Directory first.
                </small>
              )}
            </div>

            <div className="cjd-field">
              <label htmlFor="cjd-role">
                Job Role <span className="cjd-req">*</span>
              </label>
              <input
                id="cjd-role"
                type="text"
                name="jobRole"
                className="cjd-input"
                value={formData.jobRole}
                onChange={handleChange}
                required
                placeholder="e.g., Full Stack Developer"
              />
            </div>

            <div className="cjd-field">
              <label htmlFor="cjd-ctc">
                Package / CTC Details <span className="cjd-req">*</span>
              </label>
              <input
                id="cjd-ctc"
                type="text"
                name="ctc"
                className="cjd-input"
                value={formData.ctc}
                onChange={handleChange}
                required
                placeholder="e.g., 6.5 LPA - 8.0 LPA"
              />
            </div>

            <div className="cjd-field">
              <label htmlFor="cjd-deadline">
                Application Deadline <span className="cjd-req">*</span>
              </label>
              <input
                id="cjd-deadline"
                type="datetime-local"
                name="deadline"
                className="cjd-input"
                value={formData.deadline}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        {/* Section 2: Eligibility Criteria */}
        <div className="cjd-policy-box">
          <div className="cjd-policy-header">
            <h4>2. Eligibility Criteria (Policy Lock)</h4>
            <span className="cjd-policy-badge">Auto-enforced on Apply</span>
          </div>

          <div className="cjd-grid" style={{ marginBottom: '16px' }}>
            <div className="cjd-field">
              <label htmlFor="cjd-cgpa">
                Minimum CGPA <span className="cjd-req">*</span>
              </label>
              <input
                id="cjd-cgpa"
                type="number"
                step="0.01"
                min="0"
                max="10"
                name="minCgpa"
                className="cjd-input"
                value={formData.minCgpa}
                onChange={handleChange}
                required
                placeholder="e.g., 6.5"
              />
            </div>

            <div className="cjd-field">
              <label htmlFor="cjd-backlogs">
                Maximum Active Backlogs <span className="cjd-req">*</span>
              </label>
              <input
                id="cjd-backlogs"
                type="number"
                min="0"
                name="maxBacklogs"
                className="cjd-input"
                value={formData.maxBacklogs}
                onChange={handleChange}
                required
                placeholder="e.g., 0"
              />
            </div>
          </div>

          <div className="cjd-field">
            <label htmlFor="cjd-branches">
              Allowed Branches (Comma separated) <span className="cjd-req">*</span>
            </label>
            <input
              id="cjd-branches"
              type="text"
              name="branchesString"
              className="cjd-input"
              value={formData.branchesString}
              onChange={handleChange}
              required
              placeholder="e.g., BTech CS, MSc ICT, MCA"
            />
            <div className="cjd-branch-chips">
              {COMMON_BRANCHES.map((branch) => {
                const isSelected = selectedBranchesLower.includes(
                  branch.toLowerCase()
                );
                return (
                  <button
                    key={branch}
                    type="button"
                    className={`cjd-branch-chip ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleToggleBranch(branch)}
                  >
                    {isSelected ? `✓ ${branch}` : `+ ${branch}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Section 3: Job Description */}
        <div className="cjd-section">
          <div className="cjd-section-title">3. Description & Selection Process</div>
          <div className="cjd-field">
            <label htmlFor="cjd-desc">
              Job Description & Additional Requirements <span className="cjd-req">*</span>
            </label>
            <textarea
              id="cjd-desc"
              name="description"
              className="cjd-textarea"
              value={formData.description}
              onChange={handleChange}
              required
              rows="5"
              placeholder="Enter key responsibilities, required technical/soft skills, bond details (if any), and interview rounds..."
            />
            <span className="cjd-hint">
              {formData.description.length} characters • Shown directly on the student Job Board feed.
            </span>
          </div>
        </div>

        {/* Submit & Reset Actions */}
        <div className="cjd-footer">
          <button
            type="button"
            className="cjd-btn-reset"
            onClick={handleReset}
            disabled={submitting}
          >
            Clear Form
          </button>
          <button
            type="submit"
            className="cjd-btn-submit"
            disabled={submitting}
          >
            {submitting ? 'Publishing Drive...' : 'Publish Job Drive'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateJobDrive;