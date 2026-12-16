import React, { useState, useEffect } from "react";
import api from "../../API/axios";
import ProfileForm from "./ProfileForm";

const ProfileView = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/profiles/me");
      setProfile(res.data);
      setIsEditing(false);
    } catch (err) {
      if (err.response?.status === 404) {
        setIsEditing(true);
      } else {
        setError("Failed to load profile.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleProfileSaved = (updatedProfileData) => {
    setProfile(updatedProfileData);
    setIsEditing(false);
    setError("");
  };

  if (loading) return <div>Loading profile data...</div>;
  if (error && !isEditing) return <div className="error-message">{error}</div>;

  if (isEditing) {
    return (
      <ProfileForm
        initialData={profile}
        onSuccess={handleProfileSaved}
        onCancel={() => setIsEditing(false)}
      />
    );
  }

  return (
    <div className="card">
      {/* Header & Verification Badge */}
      <div
        className="card-header flex-between"
        style={{ marginBottom: "20px" }}
      >
        <h3 style={{ margin: 0 }}>Academic Details</h3>
        <span
          className={`status-badge ${profile.verificationStatus?.toLowerCase()}`}
        >
          {profile.verificationStatus || "Pending"}
        </span>
      </div>

      {/* Core Academic Grid */}
      <div className="profile-grid">
        <div className="detail-group">
          <label>Enrollment Number</label>
          <p>{profile.enrollmentNo || "N/A"}</p>
        </div>
        <div className="detail-group">
          <label>Branch</label>
          <p>{profile.branch || "N/A"}</p>
        </div>
        <div className="detail-group">
          <label>Current CGPA</label>
          <p>{profile.cgpa ?? "N/A"}</p>
        </div>
        <div className="detail-group">
          <label>Last Sem CGPA</label>
          <p>{profile.lastSemCgpa ?? "N/A"}</p>
        </div>
        <div className="detail-group">
          <label>Active Backlogs</label>
          <p>{profile.activeBacklogs ?? 0}</p>
        </div>
        <div className="detail-group">
          <label>Placement Status</label>
          <p>{profile.isPlaced ? "Placed 🎓" : "Actively Looking"}</p>
        </div>

        <div className="detail-group">
          <label>10th Marks</label>
          <p>{profile.tenthMarks || "N/A"}</p>
        </div>
        <div className="detail-group">
          <label>12th Marks</label>
          <p>{profile.twelfthMarks || "N/A"}</p>
        </div>
        <div className="detail-group">
          <label>Highest Education</label>
          <p>{profile.highestEducation || "N/A"}</p>
        </div>
        <div className="detail-group">
          <label>College / Institute</label>
          <p>{profile.collegeName || "N/A"}</p>
        </div>
      </div>

      {/* Contact & Resume Section */}
      <div
        style={{
          marginTop: "25px",
          paddingTop: "20px",
          borderTop: "1px solid #e2e8f0",
        }}
      >
        <h4 style={{ margin: "0 0 15px 0", color: "#0f172a" }}>
          Contact & Documents
        </h4>
        <div className="profile-grid">
          <div className="detail-group">
            <label>Phone Number</label>
            <p>{profile.userId?.phone || profile.phone || "Not provided"}</p>
          </div>
          <div className="detail-group">
            <label>Address</label>
            <p>{profile.address || "Not provided"}</p>
          </div>
          <div className="detail-group">
            <label>Resume</label>
            <p>
              {profile.resumeUrl ? (
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#2563eb", textDecoration: "underline" }}
                >
                  View Resume ↗
                </a>
              ) : (
                "Not uploaded"
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Internship Section (only renders if student has internship info) */}
      {profile.internship?.hasCompleted && (
        <div
          style={{
            marginTop: "25px",
            paddingTop: "20px",
            borderTop: "1px solid #e2e8f0",
          }}
        >
          <h4 style={{ margin: "0 0 15px 0", color: "#0f172a" }}>
            Internship Experience
          </h4>
          <div className="profile-grid">
            <div className="detail-group">
              <label>Company</label>
              <p>{profile.internship.companyName || "N/A"}</p>
            </div>
            <div className="detail-group">
              <label>Duration</label>
              <p>{profile.internship.duration || "N/A"}</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Button */}
      <div
        style={{
          marginTop: "30px",
          paddingTop: "20px",
          borderTop: "1px solid #e2e8f0",
        }}
      >
        <button className="btn-secondary" onClick={() => setIsEditing(true)}>
          Edit Profile Details
        </button>
      </div>
    </div>
  );
};

export default ProfileView;
