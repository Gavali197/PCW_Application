import React, { useState, useEffect, useMemo } from "react";
import api from "../../API/axios";
import "./JobBoard.css";

const FILTER_TABS = [
  { id: "open", label: "Open Now" },
  { id: "eligible", label: "Eligible for Me" },
  { id: "applied", label: "Applied" },
  { id: "all", label: "All Drives" },
  { id: "closed", label: "Closed" },
];

const JobBoard = () => {
  const [jobs, setJobs] = useState([]);
  const [profile, setProfile] = useState(null);
  const [appliedDriveIds, setAppliedDriveIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search, Filter & Sort
  const [activeFilter, setActiveFilter] = useState("open");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("deadline");

  // Expandable Descriptions & Modal State
  const [expandedDesc, setExpandedDesc] = useState({});
  const [selectedJob, setSelectedJob] = useState(null);
  const [applyingId, setApplyingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (text, type = "success") => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const fetchBoardData = async () => {
      setLoading(true);
      try {
        const [jobsRes, profileRes, appsRes] = await Promise.allSettled([
          api.get("/jobs"),
          api.get("/profiles/me"),
          api.get("/applications/my"),
        ]);

        if (jobsRes.status === "fulfilled") {
          setJobs(jobsRes.value.data || []);
        } else {
          setError("Failed to load available job drives.");
        }

        if (profileRes.status === "fulfilled") {
          setProfile(profileRes.value.data);
        }

        if (appsRes.status === "fulfilled") {
          const ids = new Set(
            (appsRes.value.data || []).map((a) => a.driveId?._id || a.driveId)
          );
          setAppliedDriveIds(ids);
        }
      } catch (err) {
        setError("Failed to load available job drives.");
      } finally {
        setLoading(false);
      }
    };

    fetchBoardData();
  }, []);

  // Enrich jobs with deadline status and student eligibility
  const enrichedJobs = useMemo(() => {
    const now = new Date();

    return jobs.map((job) => {
      const deadlineDate = job.deadline ? new Date(job.deadline) : null;
      const deadlineEnd = deadlineDate ? new Date(deadlineDate) : null;
      if (deadlineEnd) {
        deadlineEnd.setHours(23, 59, 59, 999);
      }

      const isClosed =
        job.status === "Closed" ||
        (deadlineEnd && deadlineEnd.getTime() < now.getTime());

      const isToday =
        deadlineDate && deadlineDate.toDateString() === now.toDateString();

      const daysLeft = deadlineEnd
        ? Math.ceil((deadlineEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        : null;

      const minCgpa = Number(job.eligibility?.minCgpa ?? 0);
      const maxBacklogs = Number(job.eligibility?.maxBacklogs ?? 0);
      const allowedBranches =
        job.eligibility?.allowedBranches ||
        job.eligibility?.branches ||
        job.eligibleBranches ||
        [];

      let isEligible = true;
      let ineligibilityReason = "";

      if (profile) {
        if (profile.isPlaced) {
          isEligible = false;
          ineligibilityReason = "Already Placed (Policy Lock)";
        } else if (profile.verificationStatus !== "Verified") {
          isEligible = false;
          ineligibilityReason = "Profile verification pending";
        } else if (Number(profile.cgpa || 0) < minCgpa) {
          isEligible = false;
          ineligibilityReason = `Requires ${minCgpa}+ CGPA`;
        } else if (Number(profile.activeBacklogs || 0) > maxBacklogs) {
          isEligible = false;
          ineligibilityReason = `Max ${maxBacklogs} backlogs allowed`;
        } else if (
          allowedBranches.length > 0 &&
          !allowedBranches.some(
            (b) => b.trim().toLowerCase() === (profile.branch || "").trim().toLowerCase()
          )
        ) {
          isEligible = false;
          ineligibilityReason = `Only for ${allowedBranches.join(", ")}`;
        }
      }

      const isApplied = appliedDriveIds.has(job._id);
      const numericCtc =
        parseFloat(String(job.ctc || "0").replace(/[^\d.]/g, "")) || 0;

      return {
        ...job,
        deadlineDate,
        isClosed,
        isToday,
        daysLeft,
        minCgpa,
        maxBacklogs,
        allowedBranches,
        isEligible,
        ineligibilityReason,
        isApplied,
        numericCtc,
      };
    });
  }, [jobs, profile, appliedDriveIds]);

  // Filter & Sort
  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = enrichedJobs.filter((job) => {
      if (activeFilter === "open" && job.isClosed) return false;
      if (activeFilter === "closed" && !job.isClosed) return false;
      if (activeFilter === "eligible" && (job.isClosed || !job.isEligible)) return false;
      if (activeFilter === "applied" && !job.isApplied) return false;

      if (q) {
        const searchable = [
          job.companyId?.companyName,
          job.jobRole,
          job.description,
          ...(job.allowedBranches || []),
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!searchable.includes(q)) return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "ctc") return b.numericCtc - a.numericCtc;
      if (sortBy === "newest")
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      const timeA = a.deadlineDate ? a.deadlineDate.getTime() : Number.MAX_SAFE_INTEGER;
      const timeB = b.deadlineDate ? b.deadlineDate.getTime() : Number.MAX_SAFE_INTEGER;
      return timeA - timeB;
    });
  }, [enrichedJobs, activeFilter, searchQuery, sortBy]);

  const openCount = enrichedJobs.filter((j) => !j.isClosed).length;
  const eligibleCount = enrichedJobs.filter((j) => !j.isClosed && j.isEligible).length;

  const handleApply = async (job) => {
    if (!job) return;
    setApplyingId(job._id);
    try {
      await api.post(`/applications/drive/${job._id}`);
      setAppliedDriveIds((prev) => new Set(prev).add(job._id));
      showToast(
        "Successfully applied to " + (job.companyId?.companyName || "the drive")
      );
      setSelectedJob(null);
    } catch (err) {
      showToast(
        err.response?.data?.message ||
          "Failed to apply. Check your eligibility or if you already applied.",
        "error"
      );
    } finally {
      setApplyingId(null);
    }
  };

  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="jb-container">
      {toast && (
        <div className={`jb-toast ${toast.type === "error" ? "error" : ""}`}>
          {toast.text}
        </div>
      )}

      {/* Header & Summary */}
      <div className="jb-header">
        <div>
          <h2 className="jb-heading">Active Placement Drives</h2>
          <p className="jb-subtitle">
            Full drive details, eligibility criteria, and coordinator info in one feed.
          </p>
        </div>

        <div className="jb-stats">
          <div className="jb-stat-pill">
            Open Drives: <span>{openCount}</span>
          </div>
          <div className="jb-stat-pill">
            Eligible for You: <span>{eligibleCount}</span>
          </div>
        </div>
      </div>

      {/* Search, Sort & Filter Bar */}
      <div className="jb-toolbar">
        <div className="jb-toolbar-top">
          <div className="jb-search-wrap">
            <span className="jb-search-icon">🔍</span>
            <input
              type="text"
              className="jb-search-input"
              placeholder="Search by company, job role, skills, or branch..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select
            className="jb-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="deadline">📅 Deadline: Soonest</option>
            <option value="ctc">💰 CTC: High to Low</option>
            <option value="newest">🕒 Recently Posted</option>
          </select>
        </div>

        <div className="jb-pills">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.id}
              className={`jb-pill ${activeFilter === tab.id ? "active" : ""}`}
              onClick={() => setActiveFilter(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Vertical Stacked Feed (One Post Below Another) */}
      {loading ? (
        <div className="jb-feed">
          {[1, 2].map((n) => (
            <div key={n} className="jb-card">
              <div className="jb-skeleton" style={{ width: "40%", height: "20px" }} />
              <div className="jb-skeleton" style={{ width: "100%", height: "54px" }} />
              <div className="jb-skeleton" style={{ width: "85%" }} />
            </div>
          ))}
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="jb-empty">
          <div style={{ fontSize: "36px", marginBottom: "10px" }}>💼</div>
          <h3 style={{ margin: "0 0 6px 0", color: "#0f172a" }}>
            No placement drives match this filter
          </h3>
          <p style={{ margin: "0 0 16px 0", fontSize: "14px" }}>
            Switch to <strong>All Drives</strong> to view past and upcoming drives.
          </p>
          {activeFilter !== "all" && (
            <button className="jb-pill active" onClick={() => setActiveFilter("all")}>
              Show All Drives ({enrichedJobs.length})
            </button>
          )}
        </div>
      ) : (
        <div className="jb-feed">
          {filteredJobs.map((job) => {
            const companyName = job.companyId?.companyName || "Company";
            const initials = companyName.slice(0, 2);
            const descText =
              job.description || "No specific description provided for this drive.";
            const isLongDesc = descText.length > 280;
            const isExpanded = !!expandedDesc[job._id];

            return (
              <article
                key={job._id}
                className={`jb-card ${job.isClosed ? "closed" : ""}`}
              >
                {/* 1. Post Header: Company, Role & Badges */}
                <div className="jb-card-header">
                  <div className="jb-company-row">
                    <div className="jb-company-avatar">{initials}</div>
                    <div>
                      <h3 className="jb-company-name">{companyName}</h3>
                      <div className="jb-role-row">
                        <span className="jb-role-title">{job.jobRole}</span>
                        {job.companyId?.industry && (
                          <span className="jb-sub-meta">
                            • {job.companyId.industry}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="jb-header-badges">
                    {profile && !job.isClosed && (
                      <span
                        className={`jb-badge ${
                          job.isEligible ? "eligible" : "ineligible"
                        }`}
                      >
                        {job.isEligible
                          ? "✓ Eligible"
                          : `✕ ${job.ineligibilityReason}`}
                      </span>
                    )}

                    {job.isApplied ? (
                      <span className="jb-badge applied">✓ Applied</span>
                    ) : job.isClosed ? (
                      <span className="jb-badge closed">Closed</span>
                    ) : job.isToday ? (
                      <span className="jb-badge urgent">Closes Today</span>
                    ) : job.daysLeft !== null && job.daysLeft <= 3 ? (
                      <span className="jb-badge urgent">{job.daysLeft}d left</span>
                    ) : (
                      <span className="jb-badge open">Open</span>
                    )}
                  </div>
                </div>

                {/* 2. Key Drive Specs Bar */}
                <div className="jb-specs-bar">
                  <div className="jb-spec-item">
                    <label>💰 Package (CTC)</label>
                    <span>{job.ctc || "Not disclosed"}</span>
                  </div>
                  <div className="jb-spec-item">
                    <label>📅 Deadline</label>
                    <span className={!job.isClosed ? "deadline-text" : ""}>
                      {job.deadlineDate
                        ? job.deadlineDate.toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>
                  <div className="jb-spec-item">
                    <label>🎓 Min CGPA</label>
                    <span>{job.minCgpa}+ CGPA</span>
                  </div>
                  <div className="jb-spec-item">
                    <label>📚 Max Backlogs</label>
                    <span>
                      {job.maxBacklogs === 0
                        ? "0 Allowed"
                        : `Up to ${job.maxBacklogs}`}
                    </span>
                  </div>
                  <div className="jb-spec-item">
                    <label>🏛️ Eligible Branches</label>
                    <span>
                      {job.allowedBranches?.length > 0
                        ? job.allowedBranches.join(", ")
                        : "All Branches"}
                    </span>
                  </div>
                </div>

                {/* 3. Blog-Style Job Description */}
                <div className="jb-desc-box">
                  <div className="jb-desc-label">Job Description & Process</div>
                  <p className="jb-desc-text">
                    {isLongDesc && !isExpanded
                      ? `${descText.slice(0, 280)}...`
                      : descText}
                  </p>
                  {isLongDesc && (
                    <button
                      className="jb-read-more"
                      onClick={() =>
                        setExpandedDesc((prev) => ({
                          ...prev,
                          [job._id]: !prev[job._id],
                        }))
                      }
                    >
                      {isExpanded ? "Show less" : "Read more"}
                    </button>
                  )}
                </div>

                {/* 4. Footer: Placement Coordinator + Direct Apply */}
                <div className="jb-card-footer">
                  <div className="jb-coordinator">
                    <span>👤 Coordinator:</span>
                    <strong>
                      {job.createdBy?.fullName || "Committee Member"}
                    </strong>
                    {job.createdBy?.email && (
                      <span>({job.createdBy.email})</span>
                    )}
                    {job.createdBy?.phone && (
                      <span>• 📞 {job.createdBy.phone}</span>
                    )}
                  </div>

                  <div className="jb-footer-actions">
                    <button
                      className="jb-btn-outline"
                      onClick={() => setSelectedJob(job)}
                    >
                      Full View
                    </button>

                    {!job.isClosed && !job.isApplied && (
                      <button
                        className="jb-btn-primary"
                        disabled={applyingId === job._id || !job.isEligible}
                        onClick={() => handleApply(job)}
                      >
                        {applyingId === job._id
                          ? "Applying..."
                          : "Apply Now →"}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* --- FULL DETAILS MODAL --- */}
      {selectedJob && (
        <div
          className="jb-modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedJob(null);
          }}
        >
          <div className="jb-modal">
            <div className="jb-modal-header">
              <div>
                <h2 style={{ margin: 0, fontSize: "20px", textTransform: "capitalize" }}>
                  {selectedJob.companyId?.companyName} — {selectedJob.jobRole}
                </h2>
                <span style={{ color: "#64748b", fontSize: "13.5px" }}>
                  {selectedJob.companyId?.industry || "Campus Placement Drive"}
                </span>
              </div>
              <button
                className="jb-modal-close"
                onClick={() => setSelectedJob(null)}
              >
                ✖
              </button>
            </div>

            <div className="jb-specs-bar" style={{ marginBottom: "18px" }}>
              <div className="jb-spec-item">
                <label>Package (CTC)</label>
                <span>{selectedJob.ctc}</span>
              </div>
              <div className="jb-spec-item">
                <label>Min CGPA</label>
                <span>{selectedJob.minCgpa}+</span>
              </div>
              <div className="jb-spec-item">
                <label>Max Backlogs</label>
                <span>{selectedJob.maxBacklogs}</span>
              </div>
              <div className="jb-spec-item">
                <label>Deadline</label>
                <span className="deadline-text">
                  {new Date(selectedJob.deadline).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="jb-desc-box">
              <div className="jb-desc-label">Complete Job Description</div>
              <p className="jb-desc-text">
                {selectedJob.description ||
                  "No specific description provided for this drive."}
              </p>
            </div>

            <div
              style={{
                borderLeft: "4px solid #2563eb",
                paddingLeft: "14px",
                marginBottom: "18px",
                fontSize: "13.5px",
                color: "#475569",
              }}
            >
              <strong style={{ color: "#0f172a" }}>
                Placement Coordinator:{" "}
                {selectedJob.createdBy?.fullName || "Committee Member"}
              </strong>
              <div>Email: {selectedJob.createdBy?.email || "N/A"}</div>
              {selectedJob.createdBy?.phone && (
                <div>Phone: {selectedJob.createdBy.phone}</div>
              )}
            </div>

            {selectedJob.isApplied ? (
              <div
                style={{
                  background: "#dbeafe",
                  color: "#1d4ed8",
                  padding: "12px",
                  borderRadius: "10px",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                ✓ You have already applied to this drive.
              </div>
            ) : selectedJob.isClosed ? (
              <div
                style={{
                  background: "#f1f5f9",
                  color: "#64748b",
                  padding: "12px",
                  borderRadius: "10px",
                  textAlign: "center",
                  fontWeight: "600",
                }}
              >
                Applications for this drive are closed.
              </div>
            ) : (
              <button
                className="jb-btn-primary"
                style={{ width: "100%", padding: "12px", fontSize: "15px" }}
                disabled={applyingId === selectedJob._id || !selectedJob.isEligible}
                onClick={() => handleApply(selectedJob)}
              >
                {applyingId === selectedJob._id
                  ? "Submitting Application..."
                  : !selectedJob.isEligible
                  ? `Not Eligible (${selectedJob.ineligibilityReason})`
                  : "Apply for this Job"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default JobBoard;