import { useEffect, useState } from "react";
import { getPendingExperiencesApi, updateExperienceStatusApi } from "../../API/experienceApi";

export default function PendingExperiences() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPending = async () => {
      try {
        const data = await getPendingExperiencesApi();
        setList(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Failed to load pending experiences");
      } finally {
        setLoading(false);
      }
    };
    loadPending();
  }, []);

  const handleAction = async (id, status) => {
    try {
      await updateExperienceStatusApi(id, status);
      setList((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      alert(err.message || "Failed to update status");
    }
  };

  if (loading) return <p>Loading pending experiences...</p>;
  if (error) return <p style={{ color: "#dc2626" }}>{error}</p>;

  return (
    <div>
      <h3>Pending Interview Experiences ({list.length})</h3>
      {list.length === 0 ? (
        <p>No pending submissions.</p>
      ) : (
        list.map((exp) => (
          <div
            key={exp._id}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "16px",
              marginBottom: "12px",
              background: "#fff"
            }}
          >
            <strong>{exp.companyId?.companyName || exp.companyId?.name || "Company"}</strong> —{" "}
            {exp.roleApplied} ({exp.outcome})
            <div style={{ fontSize: "14px", color: "#6b7280", margin: "4px 0 8px" }}>
              Submitted by: {exp.studentId?.fullName || exp.studentId?.name || "Student"} (
              {exp.studentId?.email || "N/A"}) • Batch {exp.batchYear}
            </div>
            <p>{exp.introSummary}</p>
            <div style={{ display: "flex", gap: "10px" }}>
              <button
                onClick={() => handleAction(exp._id, "approved")}
                style={{
                  background: "#16a34a",
                  color: "#fff",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                Approve
              </button>
              <button
                onClick={() => handleAction(exp._id, "rejected")}
                style={{
                  background: "#dc2626",
                  color: "#fff",
                  border: "none",
                  padding: "6px 12px",
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                Reject
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}