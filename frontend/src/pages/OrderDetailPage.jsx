import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Package, Truck, CheckCircle2, Clock, MapPin, Printer, XCircle, QrCode, Image as ImageIcon, ExternalLink } from "lucide-react";
import LoadingSpinner from "../components/common/LoadingSpinner";
import api, { API_BASE_URL } from "../api/client";

const OrderDetailPage = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await api.get(`/api/orders/${id}`);
        setOrder(res.data);
      } catch (err) {
        console.error("Order detail error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleCancelOrder = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order? This action cannot be undone."
    );
    if (!confirmed) return;

    try {
      setCancelling(true);
      const res = await api.put(`/api/orders/${id}/cancel`);
      setOrder(res.data);
    } catch (err) {
      console.error("Cancel order error:", err);
      alert(err.response?.data?.detail || "Failed to cancel order. Please try again.");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingSpinner message="Generating itemized invoice..." />;
  if (!order) {
    return (
      <div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>
        <h2>Order not found</h2>
        <Link to="/orders" className="btn btn-primary" style={{ marginTop: "1rem" }}>
          Back to Orders
        </Link>
      </div>
    );
  }

  const steps = ["Pending", "Processing", "Shipped", "Delivered"];
  const currentStepIndex = steps.indexOf(order.status) !== -1 ? steps.indexOf(order.status) : 0;
  const isCancelled = order.status?.toLowerCase() === "cancelled";
  const canCancel = ["pending", "processing"].includes(order.status?.toLowerCase());

  return (
    <div className="container" style={{ padding: "2.5rem 1.25rem 4rem 1.25rem", maxWidth: "960px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <Link
          to="/orders"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            fontSize: "0.875rem",
            color: "var(--color-primary)",
            fontWeight: 600,
          }}
        >
          <ArrowLeft size={16} /> Back to My Orders
        </Link>

        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
          {canCancel && (
            <button
              onClick={handleCancelOrder}
              disabled={cancelling}
              className="btn btn-outline btn-sm"
              style={{
                borderColor: "#ef4444",
                color: "#ef4444",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                cursor: cancelling ? "not-allowed" : "pointer",
              }}
            >
              <XCircle size={14} /> {cancelling ? "Cancelling..." : "Cancel Order"}
            </button>
          )}

          <button
            onClick={() => window.print()}
            className="btn btn-outline btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
          >
            <Printer size={14} /> Print Invoice
          </button>
        </div>
      </div>

      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid var(--border-color)",
          borderRadius: "16px",
          padding: "2.5rem",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-color)", paddingBottom: "1.5rem", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Invoice for Order #{order.id}</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              Date: {new Date(order.created_at || Date.now()).toLocaleDateString("en-IN")} · Payment: {order.payment_method}
            </p>
          </div>
          <span
            className={`badge ${isCancelled ? "badge-danger" : "badge-primary"}`}
            style={{ fontSize: "0.9rem", padding: "0.4rem 0.85rem", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
          >
            {isCancelled && <XCircle size={14} />} Status: {order.status}
          </span>
        </div>

        {/* Tracking Timeline or Cancelled Notice */}
        {isCancelled ? (
          <div
            style={{
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              color: "#991b1b",
              borderRadius: "12px",
              padding: "1.1rem 1.25rem",
              marginBottom: "2.5rem",
              display: "flex",
              alignItems: "center",
              gap: "0.85rem",
            }}
          >
            <XCircle size={24} color="#dc2626" style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>Order #{order.id} is Cancelled</div>
              <div style={{ fontSize: "0.825rem", color: "#b91c1c", marginTop: "2px" }}>
                This order was cancelled. Reserved items have been released back into inventory.
              </div>
            </div>
          </div>
        ) : (
          <div style={{ marginBottom: "2.5rem" }}>
            <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1rem" }}>Fulfillment Progress</h3>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", position: "relative" }}>
              {steps.map((step, idx) => (
                <div key={step} style={{ display: "flex", flexDirection: "column", alignItems: "center", zIndex: 2 }}>
                  <div
                    style={{
                      width: "36px",
                      height: "36px",
                      borderRadius: "50%",
                      backgroundColor: idx <= currentStepIndex ? "var(--color-primary)" : "var(--bg-subtle)",
                      color: idx <= currentStepIndex ? "#ffffff" : "var(--text-muted)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 700,
                      marginBottom: "0.4rem",
                    }}
                  >
                    {idx < currentStepIndex ? <CheckCircle2 size={18} /> : idx + 1}
                  </div>
                  <span style={{ fontSize: "0.75rem", fontWeight: idx <= currentStepIndex ? 700 : 500, color: idx <= currentStepIndex ? "var(--text-main)" : "var(--text-muted)" }}>
                    {step}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Delivery Address */}
        <div style={{ backgroundColor: "var(--bg-subtle)", borderRadius: "12px", padding: "1.25rem", marginBottom: "1.5rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 700, marginBottom: "0.5rem" }}>
            <MapPin size={18} color="var(--color-primary)" /> Shipping Destination
          </div>
          <p style={{ fontWeight: 600 }}>{order.full_name} ({order.phone})</p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
            {order.address}, {order.city}, {order.district} - {order.pincode}
          </p>
        </div>

        {/* UPI Payment Receipt Status Card */}
        {(order.payment_receipt || order.payment_utr || order.payment_method?.includes("UPI")) && (
          <div
            style={{
              backgroundColor: order.payment_receipt ? "#ecfdf5" : "#fffbeb",
              border: `1.5px solid ${order.payment_receipt ? "#a7f3d0" : "#fef08a"}`,
              borderRadius: "12px",
              padding: "1.25rem",
              marginBottom: "2rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 700, fontSize: "0.95rem", color: order.payment_receipt ? "#065f46" : "#854d0e" }}>
                  <QrCode size={18} /> UPI Payment Details
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.35rem" }}>
                  Method: <strong>{order.payment_method}</strong>
                </div>
                {order.payment_utr && (
                  <div style={{ fontSize: "0.85rem", color: "var(--text-main)", marginTop: "0.25rem" }}>
                    Transaction Reference (UTR): <strong style={{ fontFamily: "monospace", letterSpacing: "0.5px" }}>{order.payment_utr}</strong>
                  </div>
                )}
                <div style={{ fontSize: "0.8rem", color: order.payment_receipt ? "#059669" : "#b45309", marginTop: "0.35rem", fontWeight: 600 }}>
                  {order.payment_receipt ? "✓ Payment receipt screenshot submitted for verification" : "⚠️ Payment screenshot pending"}
                </div>
              </div>

              {order.payment_receipt && (
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <a
                    href={order.payment_receipt.startsWith("http") ? order.payment_receipt : `${API_BASE_URL}${order.payment_receipt}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src={order.payment_receipt.startsWith("http") ? order.payment_receipt : `${API_BASE_URL}${order.payment_receipt}`}
                      alt="Payment Receipt"
                      style={{
                        width: "60px",
                        height: "60px",
                        objectFit: "cover",
                        borderRadius: "8px",
                        border: "1.5px solid #10b981",
                        cursor: "pointer",
                      }}
                    />
                  </a>
                  <a
                    href={order.payment_receipt.startsWith("http") ? order.payment_receipt : `${API_BASE_URL}${order.payment_receipt}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                    style={{
                      borderColor: "#10b981",
                      color: "#059669",
                      fontSize: "0.8rem",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.35rem",
                    }}
                  >
                    <ImageIcon size={14} /> Full View <ExternalLink size={12} />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Items List */}
        <h3 style={{ fontSize: "1.05rem", fontWeight: 800, marginBottom: "1rem" }}>Ordered Items</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "2rem" }}>
          {order.items?.map((item) => (
            <div key={item.id} style={{ display: "flex", alignItems: "center", gap: "1rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "0.85rem" }}>
              <img src={item.image} alt="" style={{ width: "50px", height: "50px", objectFit: "contain" }} />
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: "0.9rem", fontWeight: 700 }}>{item.product_name}</h4>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  Qty: {item.quantity} × ₹{Number(item.price).toLocaleString("en-IN")}
                </p>
              </div>
              <strong style={{ fontSize: "0.95rem" }}>
                ₹{(item.price * item.quantity).toLocaleString("en-IN")}
              </strong>
            </div>
          ))}
        </div>

        {/* Price Summary */}
        <div style={{ marginLeft: "auto", maxWidth: "320px", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.9rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: "var(--text-muted)" }}>Subtotal</span>
            <span>₹{Number(order.subtotal || order.total_amount).toLocaleString("en-IN")}</span>
          </div>
          {order.discount_amount > 0 && (
            <div style={{ display: "flex", justifyContent: "space-between", color: "var(--color-success)", fontWeight: 700 }}>
              <span>Discount</span>
              <span>- ₹{Number(order.discount_amount).toLocaleString("en-IN")}</span>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "space-between", color: "var(--color-success)", fontWeight: 700 }}>
            <span>Shipping</span>
            <span>FREE</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.2rem", fontWeight: 800, borderTop: "1.5px solid var(--border-color)", paddingTop: "0.6rem" }}>
            <span>Final Paid</span>
            <span style={{ color: "var(--color-primary)" }}>₹{Number(order.total_amount).toLocaleString("en-IN")}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
