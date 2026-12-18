import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Sparkles, Mail, Lock, User, Phone, ArrowRight, AlertCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    setSubmitting(true);
    try {
      await register(formData.name, formData.email, formData.password, formData.phone);
      navigate(redirect);
    } catch (err) {
      setError(err.message || "Registration failed. Please check your information.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: "4rem 1.25rem", display: "flex", justifyContent: "center" }}>
      <div
        style={{
          width: "100%",
          maxWidth: "480px",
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
          <h2 style={{ fontSize: "1.35rem", fontWeight: 800 }}>Create Your Account</h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
            Join thousands of smart shoppers and enjoy fast delivery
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

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              Full Name *
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                style={{
                  width: "100%",
                  padding: "0.7rem 0.85rem 0.7rem 2.4rem",
                  borderRadius: "10px",
                  border: "1.5px solid var(--border-color)",
                  fontSize: "0.9rem",
                }}
              />
              <User size={16} color="var(--text-muted)" style={{ position: "absolute", left: "10px", top: "14px" }} />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              Email Address *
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
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              Mobile Number (Optional)
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="10-digit number"
                style={{
                  width: "100%",
                  padding: "0.7rem 0.85rem 0.7rem 2.4rem",
                  borderRadius: "10px",
                  border: "1.5px solid var(--border-color)",
                  fontSize: "0.9rem",
                }}
              />
              <Phone size={16} color="var(--text-muted)" style={{ position: "absolute", left: "10px", top: "14px" }} />
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
              Password *
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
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
              Confirm Password *
            </label>
            <div style={{ position: "relative" }}>
              <input
                type="password"
                required
                value={formData.confirm_password}
                onChange={(e) => setFormData({ ...formData, confirm_password: e.target.value })}
                placeholder="Confirm password"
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
            {submitting ? "Creating Account..." : "Create Account"} <ArrowRight size={18} />
          </button>
        </form>

        <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--text-muted)", marginTop: "1.75rem" }}>
          Already have an account?{" "}
          <Link to={`/login?redirect=${redirect}`} style={{ color: "var(--color-primary)", fontWeight: 700 }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
