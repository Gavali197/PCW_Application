import React, { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import api from "../API/axios";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";

const Register = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { label: "", width: "0%", color: "transparent" };
    if (pwd.length < 6) {
      return {
        label: "Too short (use at least 6 characters)",
        width: "33%",
        color: "#dc2626",
      };
    }
    if (pwd.length >= 8 && /[0-9]/.test(pwd)) {
      return { label: "Strong password", width: "100%", color: "#059669" };
    }
    return { label: "Fair password", width: "66%", color: "#d97706" };
  };

  const strength = getPasswordStrength(password);
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      return setError("Passwords do not match");
    }

    setLoading(true);
    try {
      const response = await api.post("/users/register", { email, password });

      // Auto-login the user after successful registration
      login(
        {
          id: response.data._id,
          email: response.data.email,
          role: response.data.role,
        },
        response.data.token
      );

      // Registration defaults to 'Student' role, so route to student dashboard
      navigate("/student-dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Registration failed. Please try again."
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

            <h1 className="auth-side-title">Start Your Campus Placement Journey</h1>
            <p className="auth-side-desc">
              Create your student account to complete your academic profile, get verified by the placement cell, and apply for upcoming drives.
            </p>

            <ul className="auth-feature-list">
              <li className="auth-feature-item">
                <span className="auth-feature-check">✓</span>
                <span>Centralized academic & resume verification</span>
              </li>
              <li className="auth-feature-item">
                <span className="auth-feature-check">✓</span>
                <span>Instant alerts for newly posted job drives</span>
              </li>
              <li className="auth-feature-item">
                <span className="auth-feature-check">✓</span>
                <span>Direct access to placement committee announcements</span>
              </li>
            </ul>
          </div>

          <div className="auth-side-footer">
            Note: Committee and SuperAdmin accounts are managed by the Placement Cell.
          </div>
        </div>

        {/* Right Registration Form */}
        <div className="auth-form-panel">
          <div className="auth-form-header">
            <h2>Student Registration</h2>
            <p>Create your account to access the student dashboard</p>
          </div>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleRegister}>
            <div className="form-group">
              <label htmlFor="reg-email">College Email</label>
              <input
                id="reg-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="student@college.edu"
                autoComplete="email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="reg-password">Password</label>
              <div className="auth-input-wrap">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  className="has-toggle"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Create a password"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  className="auth-toggle-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {password && (
                <>
                  <div className="auth-strength-bar">
                    <div
                      className="auth-strength-fill"
                      style={{
                        width: strength.width,
                        backgroundColor: strength.color,
                      }}
                    />
                  </div>
                  <p className="auth-hint">{strength.label}</p>
                </>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="reg-confirm">Confirm Password</label>
              <input
                id="reg-confirm"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Re-enter your password"
                autoComplete="new-password"
              />
              {passwordsMismatch && (
                <p className="auth-hint error">Passwords do not match</p>
              )}
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading || passwordsMismatch}
            >
              {loading ? "Creating Account..." : "Register"}
            </button>
          </form>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Login here</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;