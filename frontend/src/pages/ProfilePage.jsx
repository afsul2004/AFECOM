import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Phone, ShieldCheck, Package, Heart, Trash2, AlertTriangle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const ProfilePage = () => {
  const { user, deleteAccount, logout } = useAuth();
  const navigate = useNavigate();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    navigate("/login");
    return null;
  }

  const handleDelete = async (e) => {
    e.preventDefault();
    setDeleteError(null);
    setSubmitting(true);
    try {
      await deleteAccount(deletePassword);
      navigate("/");
    } catch (err) {
      setDeleteError(err.message || "Failed to delete account. Incorrect password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: "3rem 1.25rem 4rem 1.25rem", maxWidth: "800px" }}>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "2rem" }}>
        Account Settings & Profile
      </h1>

      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid var(--border-color)",
          borderRadius: "16px",
          padding: "2rem",
          boxShadow: "var(--shadow-sm)",
          marginBottom: "2rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", marginBottom: "2rem" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              backgroundColor: "var(--color-primary-light)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "var(--color-primary)",
              fontWeight: 800,
              fontSize: "1.5rem",
            }}
          >
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 style={{ fontSize: "1.35rem", fontWeight: 800 }}>{user.name}</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
              Member since {new Date(user.created_at || Date.now()).toLocaleDateString("en-IN")}
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", borderTop: "1px solid var(--border-color)", paddingTop: "1.5rem" }}>
          <div>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block" }}>
              Email Address
            </span>
            <p style={{ fontSize: "0.95rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.4rem", marginTop: "0.25rem" }}>
              <Mail size={16} color="var(--color-primary)" /> {user.email}
            </p>
          </div>

          <div>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block" }}>
              Account Role
            </span>
            <p style={{ fontSize: "0.95rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.4rem", marginTop: "0.25rem" }}>
              <ShieldCheck size={16} color={user.role === "admin" ? "#f59e0b" : "#10b981"} />
              <span className={`badge ${user.role === "admin" ? "badge-warning" : "badge-success"}`}>
                {user.role.toUpperCase()}
              </span>
            </p>
          </div>

          <div>
            <span style={{ fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", color: "var(--text-muted)", display: "block" }}>
              Phone Number
            </span>
            <p style={{ fontSize: "0.95rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.4rem", marginTop: "0.25rem" }}>
              <Phone size={16} color="var(--color-primary)" /> {user.phone || "Not specified"}
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "1rem", marginTop: "2rem" }}>
          <Link to="/orders" className="btn btn-outline" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Package size={16} /> Order History
          </Link>
          <Link to="/wishlist" className="btn btn-outline" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Heart size={16} /> My Wishlist
          </Link>
          <button onClick={logout} className="btn btn-secondary">
            Sign Out
          </button>
        </div>
      </div>

      {/* Danger Zone: Account Deletion */}
      <div
        style={{
          border: "1.5px solid #fecaca",
          backgroundColor: "#fff5f5",
          borderRadius: "16px",
          padding: "1.75rem",
        }}
      >
        <h3 style={{ color: "#991b1b", fontSize: "1.05rem", fontWeight: 800, marginBottom: "0.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <AlertTriangle size={18} color="#ef4444" /> Danger Zone: Permanent Account Deletion
        </h3>
        <p style={{ color: "#7f1d1d", fontSize: "0.85rem", marginBottom: "1rem", lineHeight: 1.5 }}>
          Once your account is deleted, your profile data will be permanently purged from the database. This action cannot be undone.
        </p>

        {!showDeleteModal ? (
          <button onClick={() => setShowDeleteModal(true)} className="btn btn-danger btn-sm">
            <Trash2 size={14} /> Delete My Account
          </button>
        ) : (
          <form onSubmit={handleDelete} style={{ maxWidth: "420px", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
            {deleteError && (
              <p style={{ color: "#b91c1c", fontSize: "0.8rem", fontWeight: 700 }}>{deleteError}</p>
            )}
            <input
              type="password"
              required
              placeholder="Confirm password to delete account"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              style={{ padding: "0.6rem 0.85rem", borderRadius: "8px", border: "1.5px solid #fca5a5", fontSize: "0.85rem" }}
            />
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button type="submit" disabled={submitting} className="btn btn-danger btn-sm">
                {submitting ? "Deleting..." : "Confirm Delete"}
              </button>
              <button type="button" onClick={() => setShowDeleteModal(false)} className="btn btn-outline btn-sm">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
