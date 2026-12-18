import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, Mail, Lock, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";
import api from "../api/client";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/api/auth/forgot-password", {
        email: email,
        new_password: newPassword,
      });
      setSuccess(true);
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setError(err.message || "Failed to reset password. Please check your email address.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: "4rem 1.25rem", display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: "100%",
          maxWidth: "440px",
          backgroundColor: "#ffffff",
          border: "1px solid var(--border-color)",
          borderRadius: "20px",
          padding: "2.5rem",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--color-primary)", fontSize: "1.6rem", fontWeight: 800, marginBottom: "0.5rem" }}>
            <Sparkles size={24} color="#f59e0b" /> AF ECOM
          </div>
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800 }}>Reset Password</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
            Enter your registered email and choose a new password
          </p>
        </div>

        {error && (
          <div
            style={{
              backgroundColor: "#fee2e2",
              color: "#991b1b",
              padding: "0.85rem",
              borderRadius: "10px",
              marginBottom: "1.25rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.85rem",
              fontWeight: 600,
            }}
          >
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div
            style={{
              backgroundColor: "#d1fae5",
              color: "#065f46",
              padding: "1rem",
              borderRadius: "10px",
              marginBottom: "1.25rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.875rem",
              fontWeight: 600,
            }}
          >
            <CheckCircle2 size={18} />
            <span>Password updated successfully! Redirecting to login...</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              Registered Email Address *
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                style={{
                  width: "100%",
                  padding: "0.7rem 0.85rem 0.7rem 2.4rem",
                  borderRadius: "10px",
                  border: "1.5px solid var(--border-color)",
                  fontSize: "0.9rem",
                }}
              />
              <Mail size={16} color="var(--text-muted)" style={{ position: "absolute", left: "10px", top: "14px" }} />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              New Password *
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                style={{
                  width: "100%",
                  padding: "0.7rem 0.85rem 0.7rem 2.4rem",
                  borderRadius: "10px",
                  border: "1.5px solid var(--border-color)",
                  fontSize: "0.9rem",
                }}
              />
              <Lock size={16} color="var(--text-muted)" style={{ position: "absolute", left: "10px", top: "14px" }} />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              Confirm New Password *
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                style={{
                  width: "100%",
                  padding: "0.7rem 0.85rem 0.7rem 2.4rem",
                  borderRadius: "10px",
                  border: "1.5px solid var(--border-color)",
                  fontSize: "0.9rem",
                }}
              />
              <Lock size={16} color="var(--text-muted)" style={{ position: "absolute", left: "10px", top: "14px" }} />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", marginTop: "0.5rem" }}
          >
            {submitting ? "Updating Password..." : "Update Password"} <ArrowRight size={18} />
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--text-muted)", marginTop: "2rem" }}>
          Remember your password?{" "}
          <Link to="/login" style={{ color: "var(--color-primary)", fontWeight: 700 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
