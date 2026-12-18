import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Shield, Truck, RefreshCw, Headphones } from "lucide-react";

const Footer = () => {
  return (
    <footer className="footer-wrapper">
      {/* Value Proposition Highlights */}
      <div style={{ backgroundColor: "#1e293b", padding: "2rem 0", borderBottom: "1px solid #334155" }}>
        <div className="container">
          <div className="footer-features-grid">
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <Truck size={32} color="#38bdf8" />
              <div>
                <h5 style={{ fontSize: "0.95rem", fontWeight: 700 }}>Free Express Delivery</h5>
                <p style={{ fontSize: "0.8rem", color: "#94a3b8" }}>On all orders above ₹2,000</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <Shield size={32} color="#34d399" />
              <div>
                <h5 style={{ fontSize: "0.95rem", fontWeight: 700 }}>100% Genuine Products</h5>
                <p style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Sourced directly from verified brands</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <RefreshCw size={32} color="#fbbf24" />
              <div>
                <h5 style={{ fontSize: "0.95rem", fontWeight: 700 }}>7-Day Easy Returns</h5>
                <p style={{ fontSize: "0.8rem", color: "#94a3b8" }}>No questions asked refund policy</p>
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <Headphones size={32} color="#a78bfa" />
              <div>
                <h5 style={{ fontSize: "0.95rem", fontWeight: 700 }}>24/7 Dedicated Support</h5>
                <p style={{ fontSize: "0.8rem", color: "#94a3b8" }}>Round-the-clock customer assistance</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="container footer-top">
        <div className="footer-col">
          <Link to="/" style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "#ffffff", fontSize: "1.35rem", fontWeight: 800, marginBottom: "1rem" }}>
            <Sparkles size={20} color="#f59e0b" />
            <span>AF ECOM</span>
          </Link>
          <p style={{ fontSize: "0.875rem", lineHeight: 1.6, marginBottom: "1rem" }}>
            India’s premier high-performance e-commerce platform offering top brands in smartphones, electronics, apparel, and home essentials with verified warranty and fast delivery.
          </p>
          <p style={{ fontSize: "0.8rem", color: "#64748b" }}>
            Headquarters: sarvamaniya Street , Melecauvery , Kumbakonam , Thanjavur , Tamil Nadu , India
          </p>
        </div>

        <div className="footer-col">
          <h4>Product Categories</h4>
          <ul>
            <li><Link to="/products?category=mobiles">Smartphones & 5G</Link></li>
            <li><Link to="/products?category=electronics">Laptops & Computers</Link></li>
            <li><Link to="/products?category=fashion">Fashion & Apparel</Link></li>
            <li><Link to="/products?category=tv-appliances">Televisions & Appliances</Link></li>
            <li><Link to="/products?category=audio-cameras">Headphones & Cameras</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Customer Care</h4>
          <ul>
            <li><Link to="/orders">Track Your Order</Link></li>
            <li><Link to="/cart">View Shopping Cart</Link></li>
            <li><Link to="/wishlist">Saved Wishlist</Link></li>
            <li><Link to="/contact">Help & Contact Us</Link></li>
            <li><Link to="/about">About Our Company</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Account & Security</h4>
          <ul>
            <li><Link to="/login">Customer Login</Link></li>
            <li><Link to="/register">Create Account</Link></li>
            <li><Link to="/profile">Profile Settings</Link></li>
            <li><Link to="/forgot-password">Password Assistance</Link></li>
            <li><Link to="/admin">Admin Access</Link></li>
          </ul>
        </div>
      </div>

      {/* Copyright */}
      <div className="container footer-bottom">
        <p>© 2026 AF ECOM Inc. All rights reserved.</p>
        <div style={{ display: "flex", gap: "1.5rem" }}>
          <span>Privacy Policy</span>
          <span>Terms of Service</span>
          <span>Security</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
