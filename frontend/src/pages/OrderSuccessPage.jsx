import React from "react";
import { useParams, Link, useLocation } from "react-router-dom";
import { CheckCircle, Package, ArrowRight, Home, Image as ImageIcon } from "lucide-react";
import { API_BASE_URL } from "../api/client";

const OrderSuccessPage = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const order = location.state?.order;

  return (
    <div className="container" style={{ padding: "4rem 1.25rem", textAlign: "center" }}>
      <div
        style={{
          maxWidth: "560px",
          margin: "0 auto",
          backgroundColor: "#ffffff",
          border: "1px solid var(--border-color)",
          borderRadius: "20px",
          padding: "3.5rem 2.5rem",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <div
          style={{
            width: "80px",
            height: "80px",
            backgroundColor: "#d1fae5",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            margin: "0 auto 1.5rem auto",
          }}
        >
          <CheckCircle size={44} color="#059669" />
        </div>

        <span className="badge badge-success" style={{ fontSize: "0.85rem", padding: "0.35rem 0.75rem", marginBottom: "0.75rem" }}>
          Order Confirmed
        </span>

        <h1 style={{ fontSize: "1.85rem", fontWeight: 800, margin: "0.5rem 0" }}>
          Thank You for Shopping!
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.95rem", marginBottom: "2rem" }}>
          Your order <strong>#{orderId}</strong> has been placed successfully and is being prepared for dispatch.
        </p>

        {order && (
          <div
            style={{
              backgroundColor: "var(--bg-subtle)",
              borderRadius: "12px",
              padding: "1.25rem",
              textAlign: "left",
              fontSize: "0.875rem",
              marginBottom: "2rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <span style={{ color: "var(--text-muted)" }}>Order ID:</span>
              <strong>#{order.id}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <span style={{ color: "var(--text-muted)" }}>Total Paid / Payable:</span>
              <strong style={{ color: "var(--color-primary)" }}>
                ₹{Number(order.total_amount).toLocaleString("en-IN")}
              </strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <span style={{ color: "var(--text-muted)" }}>Payment Method:</span>
              <span>{order.payment_method}</span>
            </div>
            {order.payment_utr && (
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <span style={{ color: "var(--text-muted)" }}>UPI Ref / UTR:</span>
                <strong style={{ fontFamily: "monospace", letterSpacing: "0.5px" }}>{order.payment_utr}</strong>
              </div>
            )}
            {order.payment_receipt && (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "0.5rem",
                  padding: "0.5rem 0.75rem",
                  backgroundColor: "#ecfdf5",
                  borderRadius: "8px",
                  border: "1px solid #a7f3d0",
                }}
              >
                <span style={{ color: "#065f46", fontWeight: 700, fontSize: "0.8rem", display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <ImageIcon size={15} /> Payment Screenshot Attached
                </span>
                <a
                  href={order.payment_receipt.startsWith("http") ? order.payment_receipt : `${API_BASE_URL}${order.payment_receipt}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "var(--color-primary)", fontWeight: 700, fontSize: "0.8rem", textDecoration: "underline" }}
                >
                  View
                </a>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Delivery Pincode:</span>
              <span>{order.pincode}</span>
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <Link to="/orders" className="btn btn-primary btn-lg">
            <Package size={18} /> View My Orders
          </Link>
          <Link to="/" className="btn btn-outline btn-lg">
            <Home size={18} /> Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccessPage;
