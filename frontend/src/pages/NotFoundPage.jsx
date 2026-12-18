import React from "react";
import { Link } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";

const NotFoundPage = () => {
  return (
    <div className="container" style={{ padding: "5rem 1.25rem", textAlign: "center" }}>
      <div
        style={{
          maxWidth: "480px",
          margin: "0 auto",
          backgroundColor: "#ffffff",
          border: "1px solid var(--border-color)",
          borderRadius: "20px",
          padding: "3.5rem 2rem",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <span
          style={{
            fontSize: "5rem",
            fontWeight: 800,
            color: "var(--color-primary)",
            display: "block",
            lineHeight: 1,
            marginBottom: "1rem",
          }}
        >
          404
        </span>
        <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.5rem" }}>
          Page Not Found
        </h2>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "2rem" }}>
          The link you followed may be broken or the product page may have been moved.
        </p>
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <Link to="/" className="btn btn-primary btn-lg">
            <Home size={18} /> Return Home
          </Link>
          <Link to="/products" className="btn btn-outline btn-lg">
            Browse Catalogue
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
