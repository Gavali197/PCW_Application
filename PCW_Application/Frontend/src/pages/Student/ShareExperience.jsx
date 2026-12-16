import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { createExperienceApi, getEligibleCompaniesApi } from "../../API/experienceApi";
import PortalLayout from "../../Components/PortalLayout";

const cardStyle = {
  maxWidth: "820px",
  padding: "26px",
  background: "#fff",
  borderRadius: "10px",
  boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
};

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  marginTop: "6px",
  boxSizing: "border-box",
  fontSize: "14px",
  fontFamily: "inherit"
};

const labelStyle = {
  display: "block",
  fontWeight: 600,
  fontSize: "14px",
  marginTop: "14px",
  color: "#1e293b"
};

const secondaryBtnStyle = {
  padding: "8px 14px",
  background: "#f8fafc",
  color: "#0f172a",
  border: "1px solid #cbd5e1",
  borderRadius: "6px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer"
};

const removeBtnStyle = {
  padding: "6px 12px",
  background: "#fee2e2",
  color: "#dc2626",
  border: "none",
  borderRadius: "6px",
  fontSize: "13px",
  fontWeight: 600,
  cursor: "pointer"
};

export default function ShareExperience() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [eligibleCompanies, setEligibleCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(true);

  const [companyId, setCompanyId] = useState(searchParams.get("companyId") || "");
  const [jobDriveId, setJobDriveId] = useState(searchParams.get("driveId") || "");

  const [roleApplied, setRoleApplied] = useState("");
  const [batchYear, setBatchYear] = useState(new Date().getFullYear());
  const [difficulty, setDifficulty] = useState("Medium");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [introSummary, setIntroSummary] = useState("");
  const [finalReflection, setFinalReflection] = useState("");
  const [image, setImage] = useState(null);

  const [timeline, setTimeline] = useState([{ date: "", milestone: "" }]);
  const [rounds, setRounds] = useState([
    { roundNumber: 1, title: "", roundType: "Technical", mode: "Online", questionsText: "", notes: "" }
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadPlacedCompanies = async () => {
      try {
        const data = await getEligibleCompaniesApi();
        const list = Array.isArray(data) ? data : [];
        setEligibleCompanies(list);

        const initialCompanyId = searchParams.get("companyId");
        const matched =
          list.find((c) => String(c.companyId) === String(initialCompanyId)) ||
          (list.length === 1 ? list[0] : null);

        if (matched) {
          setCompanyId(matched.companyId);
          setJobDriveId(matched.jobDriveId || "");
          setRoleApplied((prev) => prev || matched.jobRole || "");
        } else if (initialCompanyId) {
          setCompanyId("");
        }
      } catch (err) {
        setError(err.response?.data?.message || err.message || "Failed to verify placement status");
      } finally {
        setLoadingCompanies(false);
      }
    };
    loadPlacedCompanies();
  }, [searchParams]);

  const handleCompanyChange = (selectedId) => {
    setCompanyId(selectedId);
    const matched = eligibleCompanies.find((c) => String(c.companyId) === String(selectedId));
    if (matched) {
      setJobDriveId(matched.jobDriveId || "");
      if (matched.jobRole) setRoleApplied(matched.jobRole);
    }
  };

  // Timeline handlers
  const addMilestone = () => setTimeline([...timeline, { date: "", milestone: "" }]);
  const updateMilestone = (idx, field, val) => {
    const copy = [...timeline];
    copy[idx][field] = val;
    setTimeline(copy);
  };
  const removeMilestone = (idx) => setTimeline(timeline.filter((_, i) => i !== idx));

  // Round handlers
  const addRound = () =>
    setRounds([
      ...rounds,
      { roundNumber: rounds.length + 1, title: "", roundType: "Technical", mode: "Online", questionsText: "", notes: "" }
    ]);

  const updateRound = (idx, field, val) => {
    const copy = [...rounds];
    copy[idx][field] = val;
    setRounds(copy);
  };

  const removeRound = (idx) => {
    setRounds(
      rounds
        .filter((_, i) => i !== idx)
        .map((r, i) => ({ ...r, roundNumber: i + 1 }))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const formattedRounds = rounds.map((r, i) => ({
        roundNumber: i + 1,
        title: r.title,
        roundType: r.roundType,
        mode: r.mode,
        questionsAsked: r.questionsText
          .split("\n")
          .map((q) => q.trim())
          .filter(Boolean),
        notes: r.notes
      }));

      const fd = new FormData();
      fd.append("companyId", companyId);
      if (jobDriveId) fd.append("jobDriveId", jobDriveId);
      fd.append("roleApplied", roleApplied);
      fd.append("batchYear", batchYear);
      fd.append("difficulty", difficulty);
      fd.append("linkedinUrl", linkedinUrl);
      fd.append("introSummary", introSummary);
      fd.append("finalReflection", finalReflection);
      fd.append("timeline", JSON.stringify(timeline.filter((t) => t.date && t.milestone.trim())));
      fd.append("rounds", JSON.stringify(formattedRounds));
      if (image) fd.append("image", image);

      await createExperienceApi(fd);
      alert("Interview experience published!");
      navigate(-1);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to publish experience");
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCompanies) {
    return (
      <PortalLayout title="Share Interview Experience" activeTab="jobs">
        <div style={cardStyle}>Checking your placement eligibility...</div>
      </PortalLayout>
    );
  }

  if (eligibleCompanies.length === 0) {
    return (
      <PortalLayout title="Share Interview Experience" activeTab="jobs">
        <div style={cardStyle}>
          <p style={{ color: "#b91c1c", fontWeight: 500, marginTop: 0 }}>
            Only students selected in a placement drive can share their interview experience.
          </p>
          <button onClick={() => navigate(-1)} style={secondaryBtnStyle}>
            ← Go Back
          </button>
        </div>
      </PortalLayout>
    );
  }

  return (
    <PortalLayout title="Share Interview Experience" activeTab="jobs">
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
          <span style={{ color: "#15803d", fontSize: "14px", fontWeight: 600 }}>
            ✓ Verified Placed Student — your post will be published immediately.
          </span>
          <button type="button" onClick={() => navigate(-1)} style={secondaryBtnStyle}>
            ← Back
          </button>
        </div>

        {error && <p style={{ color: "#dc2626", fontWeight: 600 }}>{error}</p>}

        <form onSubmit={handleSubmit}>
          <label style={labelStyle}>Placed Company</label>
          <select
            style={inputStyle}
            value={companyId}
            onChange={(e) => handleCompanyChange(e.target.value)}
            required
          >
            <option value="">Select a Company...</option>
            {eligibleCompanies.map((c) => (
              <option key={c.companyId} value={c.companyId}>
                {c.companyName}
              </option>
            ))}
          </select>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px" }}>
            <div>
              <label style={labelStyle}>Role Selected For</label>
              <input
                style={inputStyle}
                placeholder="e.g., SDE-1, Web Developer"
                value={roleApplied}
                onChange={(e) => setRoleApplied(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Batch / Year</label>
              <input
                type="number"
                style={inputStyle}
                value={batchYear}
                onChange={(e) => setBatchYear(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={labelStyle}>Interview Difficulty</label>
              <select style={inputStyle} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <div>
              <label style={labelStyle}>LinkedIn Profile URL</label>
              <input
                type="url"
                style={inputStyle}
                placeholder="https://www.linkedin.com/in/your-profile"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
              />
            </div>
            <div>
              <label style={labelStyle}>Your Photo / Offer / Notes Image</label>
              <input
                type="file"
                accept="image/*"
                style={inputStyle}
                onChange={(e) => setImage(e.target.files[0] || null)}
              />
            </div>
          </div>

          <label style={labelStyle}>Short Intro / Preparation Journey</label>
          <textarea
            rows={3}
            style={inputStyle}
            placeholder="Share how you prepared and got selected..."
            value={introSummary}
            onChange={(e) => setIntroSummary(e.target.value)}
            required
          />

          {/* Dynamic Interview Timeline */}
          <h3 style={{ marginTop: "24px", marginBottom: "10px", fontSize: "16px", color: "#0f172a" }}>
            Interview Timeline
          </h3>
          {timeline.map((item, idx) => (
            <div
              key={idx}
              style={{ display: "grid", gridTemplateColumns: "170px 1fr auto", gap: "10px", marginBottom: "8px", alignItems: "center" }}
            >
              <input
                type="date"
                style={{ ...inputStyle, marginTop: 0 }}
                value={item.date}
                onChange={(e) => updateMilestone(idx, "date", e.target.value)}
              />
              <input
                style={{ ...inputStyle, marginTop: 0 }}
                placeholder="e.g., Cleared Online Assessment"
                value={item.milestone}
                onChange={(e) => updateMilestone(idx, "milestone", e.target.value)}
              />
              {timeline.length > 1 && (
                <button type="button" onClick={() => removeMilestone(idx)} style={removeBtnStyle}>
                  Remove
                </button>
              )}
            </div>
          ))}
          <button type="button" onClick={addMilestone} style={{ ...secondaryBtnStyle, marginTop: "4px" }}>
            + Add Milestone
          </button>

          {/* Dynamic Round-by-Round Breakdown */}
          <h3 style={{ marginTop: "24px", marginBottom: "10px", fontSize: "16px", color: "#0f172a" }}>
            Rounds – What Was Asked?
          </h3>
          {rounds.map((r, idx) => (
            <div
              key={idx}
              style={{
                border: "1px solid #e2e8f0",
                borderRadius: "8px",
                padding: "16px",
                marginBottom: "12px",
                background: "#f8fafc"
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong style={{ color: "#0f172a" }}>Round {idx + 1}</strong>
                {rounds.length > 1 && (
                  <button type="button" onClick={() => removeRound(idx)} style={removeBtnStyle}>
                    Remove Round
                  </button>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr", gap: "10px", marginTop: "10px" }}>
                <input
                  style={{ ...inputStyle, marginTop: 0, background: "#fff" }}
                  placeholder="Round Title (e.g., Binary Search / Bar Raiser)"
                  value={r.title}
                  onChange={(e) => updateRound(idx, "title", e.target.value)}
                  required
                />
                <select
                  style={{ ...inputStyle, marginTop: 0, background: "#fff" }}
                  value={r.roundType}
                  onChange={(e) => updateRound(idx, "roundType", e.target.value)}
                >
                  <option value="OA">OA</option>
                  <option value="Technical">Technical</option>
                  <option value="ML">ML</option>
                  <option value="HM">Hiring Manager</option>
                  <option value="Bar Raiser">Bar Raiser</option>
                  <option value="HR">HR</option>
                </select>
                <select
                  style={{ ...inputStyle, marginTop: 0, background: "#fff" }}
                  value={r.mode}
                  onChange={(e) => updateRound(idx, "mode", e.target.value)}
                >
                  <option value="Online">Online</option>
                  <option value="In-person">In-person</option>
                </select>
              </div>

              <label style={labelStyle}>Questions / Topics Asked (one per line)</label>
              <textarea
                rows={3}
                style={{ ...inputStyle, background: "#fff" }}
                placeholder={"One Binary Search DSA problem\nEdge cases and follow-up questions"}
                value={r.questionsText}
                onChange={(e) => updateRound(idx, "questionsText", e.target.value)}
              />

              <label style={labelStyle}>Notes / Tips for this Round</label>
              <input
                style={{ ...inputStyle, background: "#fff" }}
                placeholder="How did the round go? Any tips?"
                value={r.notes}
                onChange={(e) => updateRound(idx, "notes", e.target.value)}
              />
            </div>
          ))}
          <button type="button" onClick={addRound} style={secondaryBtnStyle}>
            + Add Round
          </button>

          <label style={labelStyle}>Key Takeaways / Advice for Juniors</label>
          <textarea
            rows={3}
            style={inputStyle}
            placeholder="What helped you crack this interview?"
            value={finalReflection}
            onChange={(e) => setFinalReflection(e.target.value)}
          />

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
            style={{
              marginTop: "20px",
              width: "100%",
              padding: "12px",
              fontSize: "15px",
              fontWeight: 600,
              cursor: "pointer"
            }}
          >
            {submitting ? "Publishing..." : "Publish Interview Experience"}
          </button>
        </form>
      </div>
    </PortalLayout>
  );
}