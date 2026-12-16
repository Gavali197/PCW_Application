import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../API/axios";
import { getCompanyExperiencesApi, getEligibleCompaniesApi } from "../../API/experienceApi";
import PortalLayout from "../../Components/PortalLayout";

const sectionStyle = {
  background: "#fff",
  borderRadius: "10px",
  padding: "22px",
  marginBottom: "20px",
  boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
};

const backBtnStyle = {
  padding: "8px 14px",
  background: "#fff",
  color: "#0f172a",
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  fontSize: "13px",
  fontWeight: 600,
  marginBottom: "16px",
  cursor: "pointer"
};

const difficultyColors = {
  Easy: { bg: "#dcfce7", text: "#166534" },
  Medium: { bg: "#fef3c7", text: "#92400e" },
  Hard: { bg: "#fee2e2", text: "#991b1b" }
};

export default function JobDriveDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [drive, setDrive] = useState(null);
  const [experiences, setExperiences] = useState([]);
  const [canShare, setCanShare] = useState(false);
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        const driveData = res.data.drive || res.data;
        setDrive(driveData);

        const cId = driveData.companyId?._id || driveData.companyId;
        if (cId) {
          const [expList, eligibleList] = await Promise.all([
            getCompanyExperiencesApi(cId),
            getEligibleCompaniesApi().catch(() => [])
          ]);

          setExperiences(Array.isArray(expList) ? expList : []);
          const isPlacedHere = Array.isArray(eligibleList)
            ? eligibleList.some((c) => String(c.companyId) === String(cId))
            : false;
          setCanShare(isPlacedHere);
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to load job drive");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [id]);

  const handleApply = async () => {
    if (!drive) return;
    setApplying(true);
    try {
      await api.post(`/applications/drive/${drive._id}`);
      alert(
        "Successfully applied to " +
          (drive.companyId?.companyName || drive.companyId?.name || "this drive")
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
          "Failed to apply. Check your eligibility or if you already applied."
      );
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <PortalLayout title="Placement Drive Details" activeTab="jobs">
        <div style={sectionStyle}>Loading drive details...</div>
      </PortalLayout>
    );
  }

  if (error) {
    return (
      <PortalLayout title="Placement Drive Details" activeTab="jobs">
        <div style={{ ...sectionStyle, color: "#dc2626" }}>{error}</div>
      </PortalLayout>
    );
  }

  if (!drive) {
    return (
      <PortalLayout title="Placement Drive Details" activeTab="jobs">
        <div style={sectionStyle}>Job drive not found.</div>
      </PortalLayout>
    );
  }

  const companyObj =
    typeof drive.companyId === "object" && drive.companyId !== null ? drive.companyId : {};
  const companyIdStr = companyObj._id || drive.companyId;
  const companyTitle = companyObj.companyName || companyObj.name || "Company";

  const filteredExperiences =
    difficultyFilter === "All"
      ? experiences
      : experiences.filter((e) => (e.difficulty || "Medium") === difficultyFilter);

  return (
    <PortalLayout title={`${companyTitle} — Drive Details`} activeTab="jobs">
      <div style={{ maxWidth: "1000px" }}>
        <button onClick={() => navigate(-1)} style={backBtnStyle}>
          ← Back to Job Board
        </button>

        {/* 1. Drive Overview, Policy Lock & Apply */}
        <div style={sectionStyle}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <h2 style={{ margin: 0, color: "#0f172a" }}>{companyTitle}</h2>
              <p style={{ margin: "6px 0 0", color: "#334155", fontWeight: 600 }}>
                {drive.jobRole} {drive.jobType ? `• ${drive.jobType}` : ""}
              </p>
            </div>
            <div style={{ textAlign: "right", fontSize: "14px" }}>
              <div><strong>CTC:</strong> {drive.ctc || "Not specified"}</div>
              <div style={{ color: "#ef4444", fontWeight: 600, marginTop: "4px" }}>
                <strong>Deadline:</strong> {new Date(drive.deadline).toLocaleDateString()}
              </div>
            </div>
          </div>

          <hr style={{ margin: "16px 0", border: "none", borderTop: "1px solid #e2e8f0" }} />

          <h4 style={{ margin: "0 0 10px", color: "#0f172a" }}>Eligibility Criteria (Policy Lock)</h4>
          <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", marginBottom: "16px", fontSize: "14px", color: "#334155" }}>
            <span><strong>Min CGPA:</strong> {drive.eligibility?.minCgpa ?? 0}+</span>
            <span><strong>Max Backlogs:</strong> {drive.eligibility?.maxBacklogs ?? 0}</span>
            <span>
              <strong>Allowed Branches:</strong>{" "}
              {drive.eligibility?.allowedBranches?.length
                ? drive.eligibility.allowedBranches.join(", ")
                : "All"}
            </span>
          </div>

          {drive.description && (
            <>
              <h4 style={{ margin: "0 0 8px", color: "#0f172a" }}>Job Description</h4>
              <p style={{ whiteSpace: "pre-line", color: "#374151", fontSize: "14px", lineHeight: 1.6 }}>
                {drive.description}
              </p>
            </>
          )}

          {/* Placement Coordinator */}
          <div style={{ borderLeft: "4px solid #3b82f6", paddingLeft: "15px", margin: "18px 0" }}>
            <h4 style={{ margin: "0 0 5px 0", color: "#0f172a" }}>Placement Coordinator</h4>
            <p style={{ margin: 0, fontSize: "14px", color: "#475569" }}>
              <strong>{drive.createdBy?.fullName || drive.createdBy?.name || "Committee Member"}</strong>
              <br />
              Email: {drive.createdBy?.email || "N/A"}
              {drive.createdBy?.phone && (
                <>
                  <br />
                  Phone: {drive.createdBy.phone}
                </>
              )}
            </p>
          </div>

          <button
            className="btn-primary"
            onClick={handleApply}
            disabled={applying}
            style={{ width: "100%", padding: "12px", fontSize: "15px", fontWeight: 600, cursor: "pointer" }}
          >
            {applying ? "Submitting Application..." : "Apply for this Job"}
          </button>
        </div>

        {/* 2. Hiring Rounds (Added by Committee) */}
        <div style={sectionStyle}>
          <h3 style={{ marginTop: 0, color: "#0f172a" }}>Selection Process & Rounds</h3>
          {drive.selectionRounds?.length > 0 ? (
            <div style={{ display: "grid", gap: "12px" }}>
              {drive.selectionRounds.map((round, i) => (
                <div
                  key={i}
                  style={{
                    borderLeft: "4px solid #026aa7",
                    padding: "12px 14px",
                    background: "#f8fafc",
                    borderRadius: "6px"
                  }}
                >
                  <strong style={{ color: "#0f172a" }}>
                    Round {round.roundNumber || i + 1}: {round.roundName}
                  </strong>{" "}
                  <span style={{ color: "#64748b", fontSize: "13px" }}>
                    ({round.roundType} • {round.mode})
                  </span>
                  {round.details && (
                    <p style={{ margin: "6px 0 0", color: "#334155", fontSize: "14px" }}>{round.details}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#64748b", fontSize: "14px" }}>No round breakdown added yet.</p>
          )}

          {drive.interviewSchedules?.length > 0 && (
            <>
              <h4 style={{ marginTop: "20px", color: "#0f172a" }}>Confirmed Schedules</h4>
              {drive.interviewSchedules.map((s, i) => (
                <div key={i} style={{ marginBottom: "6px", fontSize: "14px", color: "#334155" }}>
                  <strong>{s.roundName}:</strong> {new Date(s.dateTime).toLocaleString()} — {s.venueOrLink}
                </div>
              ))}
            </>
          )}
        </div>

        {/* 3. Placed Student Interview Experiences (LinkedIn + LeetCode Style) */}
        <div style={sectionStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "10px"
            }}
          >
            <div>
              <h3 style={{ margin: 0, color: "#0f172a" }}>Interview Experiences ({experiences.length})</h3>
              <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
                Verified stories shared by students placed at {companyTitle}
              </p>
            </div>

            {canShare && (
              <button
                onClick={() =>
                  navigate(`/experiences/new?companyId=${companyIdStr}&driveId=${drive._id}`)
                }
                style={{
                  padding: "10px 16px",
                  background: "#0a66c2",
                  color: "#fff",
                  border: "none",
                  borderRadius: "6px",
                  fontSize: "14px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                + Share Your Interview Experience
              </button>
            )}
          </div>

          {/* LeetCode-style Difficulty Filter Pills */}
          <div style={{ display: "flex", gap: "8px", margin: "16px 0", flexWrap: "wrap" }}>
            {["All", "Easy", "Medium", "Hard"].map((tab) => (
              <button
                key={tab}
                onClick={() => setDifficultyFilter(tab)}
                style={{
                  padding: "6px 14px",
                  borderRadius: "20px",
                  border: "1px solid #cbd5e1",
                  background: difficultyFilter === tab ? "#0f172a" : "#f8fafc",
                  color: difficultyFilter === tab ? "#fff" : "#334155",
                  fontSize: "13px",
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {filteredExperiences.length === 0 ? (
            <p style={{ color: "#64748b", fontSize: "14px" }}>No interview experiences shared yet.</p>
          ) : (
            filteredExperiences.map((exp) => {
              const studentName = exp.studentId?.fullName || exp.studentId?.name || "Placed Student";
              const initials = studentName
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              const diffStyle = difficultyColors[exp.difficulty || "Medium"] || difficultyColors.Medium;
              const roundCount = exp.rounds?.length || 0;

              return (
                <div
                  key={exp._id}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    padding: "20px",
                    marginBottom: "18px",
                    background: "#ffffff"
                  }}
                >
                  {/* LinkedIn-Style Author Header */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      flexWrap: "wrap",
                      gap: "12px"
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      {exp.imageUrl ? (
                        <img
                          src={`http://localhost:3030${exp.imageUrl}`}
                          alt={studentName}
                          style={{
                            width: "52px",
                            height: "52px",
                            borderRadius: "50%",
                            objectFit: "cover",
                            border: "2px solid #e2e8f0"
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "52px",
                            height: "52px",
                            borderRadius: "50%",
                            background: "#0a66c2",
                            color: "#fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 700,
                            fontSize: "17px"
                          }}
                        >
                          {initials}
                        </div>
                      )}

                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <strong style={{ fontSize: "16px", color: "#0f172a" }}>{studentName}</strong>
                          <span
                            style={{
                              fontSize: "12px",
                              fontWeight: 600,
                              padding: "2px 8px",
                              borderRadius: "12px",
                              background: "#dcfce7",
                              color: "#15803d"
                            }}
                          >
                            ✓ Placed
                          </span>
                        </div>
                        <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>
                          {exp.roleApplied} • Batch {exp.batchYear} •{" "}
                          {new Date(exp.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {exp.linkedinUrl && (
                      <a
                        href={exp.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          padding: "6px 12px",
                          borderRadius: "6px",
                          background: "#0a66c2",
                          color: "#fff",
                          textDecoration: "none",
                          fontSize: "13px",
                          fontWeight: 600
                        }}
                      >
                        in LinkedIn ↗
                      </a>
                    )}
                  </div>

                  {/* LeetCode-Style Tag Row */}
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "12px" }}>
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        padding: "3px 10px",
                        borderRadius: "6px",
                        background: diffStyle.bg,
                        color: diffStyle.text
                      }}
                    >
                      Difficulty: {exp.difficulty || "Medium"}
                    </span>
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        padding: "3px 10px",
                        borderRadius: "6px",
                        background: "#f1f5f9",
                        color: "#334155"
                      }}
                    >
                      {roundCount === 1 ? "1 Round" : `${roundCount} Rounds`}
                    </span>
                    <span
                      style={{
                        fontSize: "12px",
                        fontWeight: 600,
                        padding: "3px 10px",
                        borderRadius: "6px",
                        background: "#eff6ff",
                        color: "#1d4ed8"
                      }}
                    >
                      {exp.roleApplied}
                    </span>
                  </div>

                  {/* Intro Summary */}
                  <p style={{ marginTop: "14px", color: "#1e293b", fontSize: "14px", lineHeight: 1.6 }}>
                    {exp.introSummary}
                  </p>

                  {/* Vertical Dot Timeline */}
                  {exp.timeline?.length > 0 && (
                    <div style={{ marginTop: "16px" }}>
                      <strong style={{ fontSize: "14px", color: "#0f172a" }}>
                        📅 Interview Timeline
                      </strong>
                      <div
                        style={{
                          marginTop: "10px",
                          paddingLeft: "16px",
                          borderLeft: "2px solid #cbd5e1",
                          display: "grid",
                          gap: "8px"
                        }}
                      >
                        {exp.timeline.map((t, i) => (
                          <div key={i} style={{ position: "relative", fontSize: "14px", color: "#334155" }}>
                            <span
                              style={{
                                position: "absolute",
                                left: "-22px",
                                top: "5px",
                                width: "10px",
                                height: "10px",
                                borderRadius: "50%",
                                background: "#0a66c2"
                              }}
                            />
                            <strong>{new Date(t.date).toLocaleDateString()}:</strong> {t.milestone}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* LeetCode-Style Round Cards */}
                  {exp.rounds?.length > 0 && (
                    <div style={{ marginTop: "18px" }}>
                      <strong style={{ fontSize: "14px", color: "#0f172a" }}>
                        💻 Rounds – What Was Asked?
                      </strong>
                      <div style={{ display: "grid", gap: "10px", marginTop: "10px" }}>
                        {exp.rounds.map((r, i) => (
                          <div
                            key={i}
                            style={{
                              background: "#f8fafc",
                              border: "1px solid #e2e8f0",
                              borderRadius: "8px",
                              padding: "12px 14px"
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                flexWrap: "wrap",
                                gap: "8px"
                              }}
                            >
                              <strong style={{ color: "#0f172a", fontSize: "14px" }}>
                                Round {r.roundNumber || i + 1} – {r.title}
                              </strong>
                              <span
                                style={{
                                  fontSize: "12px",
                                  padding: "2px 8px",
                                  borderRadius: "10px",
                                  background: "#e2e8f0",
                                  color: "#334155"
                                }}
                              >
                                {r.roundType} • {r.mode}
                              </span>
                            </div>

                            {r.questionsAsked?.length > 0 && (
                              <ul style={{ margin: "8px 0 4px", paddingLeft: "20px", color: "#334155", fontSize: "14px" }}>
                                {r.questionsAsked.map((q, qi) => (
                                  <li key={qi} style={{ marginBottom: "4px" }}>{q}</li>
                                ))}
                              </ul>
                            )}
                            {r.notes && (
                              <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#475569" }}>
                                <em>Note: {r.notes}</em>
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Key Takeaway Box */}
                  {exp.finalReflection && (
                    <div
                      style={{
                        marginTop: "16px",
                        padding: "12px 14px",
                        background: "#f0fdf4",
                        borderLeft: "4px solid #16a34a",
                        borderRadius: "6px",
                        fontSize: "14px",
                        color: "#14532d"
                      }}
                    >
                      <strong>💡 Key Takeaway:</strong> {exp.finalReflection}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </PortalLayout>
  );
}