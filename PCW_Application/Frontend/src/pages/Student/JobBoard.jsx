import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../API/axios";
import "../admin/Admin.css";
import PortalLayout from "../../Components/PortalLayout";

const JobBoard = () => {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await api.get("/jobs");
        setJobs(res.data);
      } catch (err) {
        setError("Failed to load available job drives.");
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, []);

  if (loading) return <div>Loading opportunities...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>Active Placement Drives</h2>

      {jobs.length === 0 ? (
        <div className="card" style={{ textAlign: "center" }}>
          No active job drives at the moment.
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "20px",
          }}
        >
          {jobs.map((job) => (
            <div
              key={job._id}
              className="card"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <h3 style={{ margin: "0 0 5px 0", color: "#1e293b" }}>
                  {job.companyId?.companyName}
                </h3>
                <p
                  style={{
                    margin: "0 0 10px 0",
                    fontWeight: "bold",
                    color: "#0f172a",
                  }}
                >
                  {job.jobRole} {job.jobType ? `• ${job.jobType}` : ""}
                </p>
                <div
                  style={{
                    fontSize: "14px",
                    color: "#475569",
                    marginBottom: "15px",
                  }}
                >
                  <p style={{ margin: "5px 0" }}>💰 CTC: {job.ctc}</p>
                  <p style={{ margin: "5px 0" }}>
                    📅 Deadline: {new Date(job.deadline).toLocaleDateString()}
                  </p>
                  {job.selectionRounds?.length > 0 && (
                    <p style={{ margin: "5px 0" }}>
                      🎯 Rounds: {job.selectionRounds.length}
                    </p>
                  )}
                </div>
              </div>

              <button
                className="btn-secondary"
                onClick={() => navigate(`/drives/${job._id}`)}
                style={{ width: "100%" }}
              >
                View Full Details
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default JobBoard;