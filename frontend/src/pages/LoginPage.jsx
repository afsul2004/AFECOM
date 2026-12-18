import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Sparkles, Mail, Lock, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(formData.email, formData.password);
      navigate(redirect);
    } catch (err) {
      setError(err.message || "Invalid credentials. Please verify your email and password.");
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
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800 }}>Welcome Back</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
            Sign in to access your orders, cart, and account profile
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

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.2rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              Email Address
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.35rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 700 }}>Password</label>
              <Link to="/forgot-password" style={{ fontSize: "0.8rem", color: "var(--color-primary)", fontWeight: 600 }}>
                Forgot password?
              </Link>
            </div>
            <div style={{ position: "relative" }}>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="Enter your password"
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
            {submitting ? "Signing in..." : "Sign In"} <ArrowRight size={18} />
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--text-muted)", marginTop: "2rem" }}>
          Don't have an account?{" "}
          <Link to={`/register?redirect=${redirect}`} style={{ color: "var(--color-primary)", fontWeight: 700 }}>
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
