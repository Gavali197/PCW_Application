import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../API/axios";
import Sidebar from "./Sidebar";
import "../pages/student/Dashboard.css";

const STUDENT_MENU = [
  { id: "profile", label: "My Profile", icon: "👤" },
  { id: "jobs", label: "Job Board", icon: "💼" },
  { id: "applications", label: "My Applications", icon: "📄" },
  { id: "settings", label: "Account Settings", icon: "⚙️" }
];

const COMMITTEE_MENU = [
  { id: "companies", label: "Company Directory", icon: "🏢" },
  { id: "createJob", label: "Post Job Drive", icon: "📢" },
  { id: "tracking", label: "Applicant Tracking", icon: "📊" },
  { id: "verify", label: "Verify Students", icon: "✅" },
  { id: "settings", label: "Account Settings", icon: "⚙️" }
];

export default function PortalLayout({ title, activeTab = "jobs", children }) {
  const { user, logout } = useContext(AuthContext);
  const [userDetails, setUserDetails] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await api.get("/settings");
        setUserDetails(res.data.user);
      } catch (err) {
        console.error("Failed to load user info", err);
      }
    };
    fetchUser();
  }, []);

  const role = userDetails?.role || user?.role || "Student";
  const isCommittee = role === "Committee" || role === "SuperAdmin";
  const menuItems = isCommittee ? COMMITTEE_MENU : STUDENT_MENU;

  const handleTabClick = (tabId) => {
    const target = isCommittee ? "/committee-dashboard" : "/student-dashboard";
    navigate(target, { state: { activeTab: tabId } });
  };

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "#f1f5f9",
        fontFamily: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif"
      }}
    >
      <Sidebar
        role={isCommittee ? "Committee" : "Student"}
        menuItems={menuItems}
        activeTab={activeTab}
        setActiveTab={handleTabClick}
        user={userDetails}
        onLogout={logout}
      />

      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: "30px",
          height: "100vh",
          overflowY: "auto",
          boxSizing: "border-box"
        }}
      >
        <header
          className="content-header"
          style={{
            marginBottom: "25px",
            borderBottom: "2px solid #e2e8f0",
            paddingBottom: "15px"
          }}
        >
          <h1 style={{ margin: 0, color: "#0f172a", fontSize: "24px" }}>{title}</h1>
        </header>

        <div className="content-body" style={{ width: "100%" }}>
          {children}
        </div>
      </main>
    </div>
  );
}