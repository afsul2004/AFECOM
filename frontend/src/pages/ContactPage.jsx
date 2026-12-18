import React, { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";

const ContactPage = () => {
  const [formData, setFormData] = useState({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 4000);
  };

  return (
    <div className="container" style={{ padding: "3rem 1.25rem 5rem 1.25rem", maxWidth: "960px" }}>
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "2.2rem", fontWeight: 800, marginBottom: "0.5rem" }}>
          Get in Touch with AF ECOM
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
          Have questions about your order, products, or corporate inquiries? We are here to help.
        </p>
      </div>

      <div className="contact-layout-grid">
        {/* Contact Info */}
        <div
          style={{
            backgroundColor: "var(--color-secondary)",
            color: "#ffffff",
            borderRadius: "16px",
            padding: "2rem",
            display: "flex",
            flexDirection: "column",
            gap: "2rem",
          }}
        >
          <div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "0.75rem" }}>
              Customer Support
            </h3>
            <p style={{ color: "#94a3b8", fontSize: "0.875rem", lineHeight: 1.6 }}>
              Our dedicated resolution desk operates 24/7. Reach out via email or toll-free helpline.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem", fontSize: "0.9rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <Phone size={30} color="#38bdf8" />
              <span>8754355134-AF ECOM (Toll-Free)</span>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
              <Mail size={30} color="#34d399" />
              <span>afsal8133@gmail.com</span>
            </div>

            <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
              <MapPin size={20} color="#f59e0b" style={{ flexShrink: 0, marginTop: "2px" }} />
              <span style={{ lineHeight: 1.5 }}>
                AF ECOM sarvamaniya Street , Melecauvery , Kumbakonam , Thanjavur , Tamil Nadu , India
              </span>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid var(--border-color)",
            borderRadius: "16px",
            padding: "2rem",
            boxShadow: "var(--shadow-sm)",
          }}
        >
          {sent && (
            <div
              style={{
                backgroundColor: "#d1fae5",
                color: "#065f46",
                padding: "1rem",
                borderRadius: "10px",
                marginBottom: "1.5rem",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.9rem",
                fontWeight: 600,
              }}
            >
              <CheckCircle2 size={18} />
              <span>Thank you! Your message has been sent to our support desk.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Your Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="John Doe"
                style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Email Address *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="name@example.com"
                style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Subject *
              </label>
              <input
                type="text"
                required
                value={formData.subject}
                onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                placeholder="Order inquiry, return status..."
                style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                Message *
              </label>
              <textarea
                required
                rows={4}
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                placeholder="Describe your inquiry..."
                style={{ width: "100%", padding: "0.65rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)", resize: "vertical" }}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: "100%", marginTop: "0.5rem" }}>
              <Send size={16} /> Send Message
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
