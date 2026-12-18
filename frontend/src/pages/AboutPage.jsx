import React from "react";
import { Sparkles, Shield, Award, Users, Truck } from "lucide-react";

const AboutPage = () => {
  return (
    <div className="container" style={{ padding: "3rem 1.25rem 5rem 1.25rem", maxWidth: "900px" }}>
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <span className="badge badge-primary" style={{ marginBottom: "0.75rem" }}>
          About AF ECOM
        </span>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 800, marginBottom: "1rem" }}>
          Redefining Online Shopping Excellence
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "1.05rem", lineHeight: 1.6 }}>
          AF ECOM was created with a mission: to make flagship consumer technology, lifestyle fashion, and modern home essentials accessible, verified, and delivered with unmatched speed.
        </p>
      </div>

      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid var(--border-color)",
          borderRadius: "16px",
          padding: "2.5rem",
          boxShadow: "var(--shadow-sm)",
          marginBottom: "3rem",
        }}
      >
        <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "1rem" }}>
          Our Core Pillars
        </h2>
        <div className="about-pillars-grid">
          <div style={{ display: "flex", gap: "1rem" }}>
            <Award size={28} color="var(--color-primary)" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.25rem" }}>Direct Brand Partnerships</h4>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                Every smartphone, laptop, and electronic accessory is sourced directly with original manufacturer warranty.
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <Truck size={28} color="#059669" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.25rem" }}>Express Logistics</h4>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                Integrated automated warehousing guarantees express dispatch within 24 hours of order confirmation.
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <Shield size={28} color="#f59e0b" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.25rem" }}>Zero-Risk Guarantee</h4>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                7-day replacement guarantee and verified Cash on Delivery options ensure 100% buyer confidence.
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <Users size={28} color="#7c3aed" style={{ flexShrink: 0 }} />
            <div>
              <h4 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "0.25rem" }}>Customer-First Support</h4>
              <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
                Dedicated technical support specialists available 24/7 to assist with ordering, tracking, and returns.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
