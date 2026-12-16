import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../API/axios";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/users/login", { email, password });

      login(
        {
          id: response.data._id,
          email: response.data.email,
          role: response.data.role,
        },
        response.data.token
      );

      if (response.data.role === "Student") navigate("/student-dashboard");
      else if (response.data.role === "Committee")
        navigate("/committee-dashboard");
      else if (response.data.role === "SuperAdmin")
        navigate("/admin-dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        {/* Left Classic Slate Panel */}
        <div className="auth-side-panel">
          <div>
            <div className="auth-brand-badge">
              <div className="auth-brand-icon">🎓</div>
              <span className="auth-brand-name">Placement Portal</span>
            </div>

            <h1 className="auth-side-title">Campus Recruitment & Career Hub</h1>
            <p className="auth-side-desc">
              Sign in to manage placement drives, track applications, and connect with campus recruiters.
            </p>

            <ul className="auth-feature-list">
              <li className="auth-feature-item">
                <span className="auth-feature-check">✓</span>
                <span>Browse eligible campus drives and apply in one click</span>
              </li>
              <li className="auth-feature-item">
                <span className="auth-feature-check">✓</span>
                <span>Track real-time shortlisting and application updates</span>
              </li>
              <li className="auth-feature-item">
                <span className="auth-feature-check">✓</span>
                <span>Read verified interview experiences from seniors</span>
              </li>
            </ul>
          </div>

          <div className="auth-side-footer">
            Training & Placement Cell • Student, Committee & Admin Access
          </div>
        </div>

        {/* Right Login Form */}
        <div className="auth-form-panel">
          <div className="auth-form-header">
            <h2>Placement System Login</h2>
            <p>Enter your registered email and password to continue</p>
          </div>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                placeholder="you@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <div className="auth-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="has-toggle"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  className="auth-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Login"}
            </button>

            <div className="auth-switch">
              New student? <Link to="/register">Create an account</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;