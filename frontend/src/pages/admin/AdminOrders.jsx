import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Clock, Truck, CheckCircle2, AlertCircle, Phone, MapPin, RefreshCw, XCircle, Image as ImageIcon, ExternalLink, QrCode } from "lucide-react";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import api, { API_BASE_URL } from "../../api/client";

const statusOptions = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setRefreshing(true);
      let url = "/api/admin/orders";
      if (statusFilter) url += `?status=${statusFilter}`;
      const res = await api.get(url);
      setOrders(res.data);
    } catch (err) {
      console.error("Admin orders error:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.put(`/api/admin/orders/${orderId}/status`, { status: newStatus });
      setOrders(orders.map((o) => (o.id === orderId ? res.data : o)));
    } catch (err) {
      alert(err.response?.data?.detail || err.message || "Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm(`Are you sure you want to cancel Order #${orderId}? Stock will be returned to inventory and order revenue will be deducted.`)) {
      return;
    }
    handleStatusChange(orderId, "Cancelled");
  };

  // Quick metrics from current order list
  const deliveredOrders = orders.filter((o) => o.status?.toLowerCase() === "delivered");
  const activePipelineOrders = orders.filter((o) => ["pending", "processing", "shipped"].includes(o.status?.toLowerCase()));
  const cancelledOrders = orders.filter((o) => o.status?.toLowerCase() === "cancelled");

  const deliveredOrderValue = deliveredOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const activePipelineValue = activePipelineOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
  const cancelledOrderValue = cancelledOrders.reduce((sum, o) => sum + Number(o.total_amount || 0), 0);

  return (
    <div className="container" style={{ padding: "2.5rem 1.25rem 4rem 1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <Link to="/admin" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", color: "var(--color-primary)", fontWeight: 600, marginBottom: "0.5rem" }}>
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Manage Customer Orders ({orders.length})</h1>
        </div>

        {/* Action Bar */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            onClick={fetchOrders}
            disabled={refreshing}
            className="btn btn-outline btn-sm"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
            title="Refresh Orders"
          >
            <RefreshCw size={14} style={{ animation: refreshing ? "spin 1s linear infinite" : "none" }} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span style={{ fontSize: "0.875rem", fontWeight: 700, color: "var(--text-muted)" }}>Filter:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: "0.45rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)", fontSize: "0.85rem", fontWeight: 600 }}
            >
              <option value="">All Orders ({orders.length})</option>
              {statusOptions.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Quick Summary Pill Bar */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "1rem",
          marginBottom: "2rem",
        }}
      >
        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "1rem", boxShadow: "var(--shadow-sm)" }}>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 700 }}>Delivered Order Value</span>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#059669", marginTop: "0.2rem" }}>
            ₹{deliveredOrderValue.toLocaleString("en-IN")}
          </div>
          <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{deliveredOrders.length} delivered orders</span>
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "1rem", boxShadow: "var(--shadow-sm)" }}>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 700 }}>Active Order Value</span>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#2563eb", marginTop: "0.2rem" }}>
            ₹{activePipelineValue.toLocaleString("en-IN")}
          </div>
          <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{activePipelineOrders.length} in pipeline (Pending/Proc/Ship)</span>
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "1rem", boxShadow: "var(--shadow-sm)" }}>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 700 }}>Cancelled Order Value</span>
          <div style={{ fontSize: "1.35rem", fontWeight: 800, color: "#dc2626", marginTop: "0.2rem" }}>
            ₹{cancelledOrderValue.toLocaleString("en-IN")}
          </div>
          <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{cancelledOrders.length} cancelled (stock restored)</span>
        </div>

        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "12px", padding: "1rem", boxShadow: "var(--shadow-sm)" }}>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 700 }}>Collected Revenue</span>
          <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "#64748b", marginTop: "0.2rem" }}>
            Not Available
          </div>
          <span style={{ fontSize: "0.7rem", color: "#d97706" }}>Gateway verification needed</span>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner message="Retrieving orders..." />
      ) : orders.length === 0 ? (
        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "16px", padding: "4rem 2rem", textAlign: "center" }}>
          <h3>No orders found for selected criteria</h3>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {orders.map((o) => {
            const isCancelled = o.status?.toLowerCase() === "cancelled";
            return (
              <div
                key={o.id}
                style={{
                  backgroundColor: "#ffffff",
                  border: isCancelled ? "1.5px solid #fecaca" : "1px solid var(--border-color)",
                  borderRadius: "16px",
                  padding: "1.75rem",
                  boxShadow: "var(--shadow-sm)",
                  opacity: isCancelled ? 0.9 : 1,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border-color)", paddingBottom: "1rem", marginBottom: "1.25rem", flexWrap: "wrap", gap: "1rem" }}>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      Order #{o.id} ·{" "}
                      <span
                        style={{
                          color: isCancelled ? "#9ca3af" : "var(--color-primary)",
                          textDecoration: isCancelled ? "line-through" : "none",
                        }}
                      >
                        ₹{Number(o.total_amount).toLocaleString("en-IN")}
                      </span>
                      {isCancelled && (
                        <span className="badge badge-danger" style={{ fontSize: "0.75rem" }}>
                          Cancelled (₹0 Revenue)
                        </span>
                      )}
                    </h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginTop: "0.2rem" }}>
                      Placed: {new Date(o.created_at || Date.now()).toLocaleString("en-IN")} · Payment: {o.payment_method}
                    </p>
                  </div>

                  {/* Status Controls */}
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                    {o.payment_receipt ? (
                      <button
                        type="button"
                        onClick={() => setSelectedReceiptOrder(o)}
                        className="btn btn-sm"
                        style={{
                          backgroundColor: "#ecfdf5",
                          border: "1px solid #10b981",
                          color: "#059669",
                          fontSize: "0.8rem",
                          fontWeight: 700,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          cursor: "pointer",
                        }}
                      >
                        <ImageIcon size={14} /> View Receipt Screenshot
                      </button>
                    ) : o.payment_method?.includes("UPI") ? (
                      <span className="badge badge-warning" style={{ fontSize: "0.75rem" }}>
                        UPI (No screenshot)
                      </span>
                    ) : null}

                    {!isCancelled && (
                      <button
                        type="button"
                        disabled={updatingId === o.id}
                        onClick={() => handleCancelOrder(o.id)}
                        className="btn btn-outline btn-sm"
                        style={{
                          borderColor: "#ef4444",
                          color: "#ef4444",
                          fontSize: "0.8rem",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.3rem",
                        }}
                        title="Cancel this order"
                      >
                        <XCircle size={14} /> Cancel Order
                      </button>
                    )}

                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <span style={{ fontSize: "0.85rem", fontWeight: 700 }}>Status:</span>
                      <select
                        value={o.status}
                        disabled={updatingId === o.id}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        style={{
                          padding: "0.4rem 0.85rem",
                          borderRadius: "8px",
                          border: isCancelled ? "1.5px solid #fca5a5" : "1.5px solid var(--border-color)",
                          fontWeight: 700,
                          backgroundColor:
                            o.status === "Delivered"
                              ? "#ecfdf5"
                              : o.status === "Shipped"
                              ? "#eff6ff"
                              : isCancelled
                              ? "#fef2f2"
                              : "#fffbeb",
                          color:
                            o.status === "Delivered"
                              ? "#065f46"
                              : o.status === "Shipped"
                              ? "#1d4ed8"
                              : isCancelled
                              ? "#dc2626"
                              : "#92400e",
                        }}
                      >
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <Link
                      to={`/orders/${o.id}`}
                      className="btn btn-outline btn-sm"
                      style={{ fontSize: "0.8rem" }}
                    >
                      Invoice
                    </Link>
                  </div>
                </div>

                {/* Delivery info & Items */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "2rem" }}>
                  <div style={{ backgroundColor: "var(--bg-subtle)", padding: "1rem", borderRadius: "10px", fontSize: "0.85rem" }}>
                    <strong style={{ display: "block", marginBottom: "0.35rem" }}>{o.full_name}</strong>
                    <p style={{ color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "0.35rem", marginBottom: "0.35rem" }}>
                      <Phone size={14} /> {o.phone}
                    </p>
                    <p style={{ color: "var(--text-muted)", display: "flex", alignItems: "flex-start", gap: "0.35rem" }}>
                      <MapPin size={14} style={{ flexShrink: 0, marginTop: "2px" }} />
                      {o.address}, {o.city}, {o.district} - {o.pincode}
                    </p>
                    {o.payment_utr && (
                      <div style={{ marginTop: "0.5rem", paddingTop: "0.5rem", borderTop: "1px dashed var(--border-color)", fontSize: "0.8rem" }}>
                        <span style={{ color: "var(--text-muted)", display: "block" }}>UPI Ref / UTR:</span>
                        <strong style={{ fontFamily: "monospace", color: "var(--color-primary)" }}>{o.payment_utr}</strong>
                      </div>
                    )}
                    {o.payment_receipt && (
                      <div style={{ marginTop: "0.6rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <img
                          src={o.payment_receipt.startsWith("http") ? o.payment_receipt : `${API_BASE_URL}${o.payment_receipt}`}
                          alt="Receipt thumbnail"
                          onClick={() => setSelectedReceiptOrder(o)}
                          style={{
                            width: "48px",
                            height: "48px",
                            objectFit: "cover",
                            borderRadius: "6px",
                            border: "1.5px solid #10b981",
                            cursor: "pointer",
                          }}
                          title="Click to view full screenshot"
                        />
                        <div>
                          <button
                            type="button"
                            onClick={() => setSelectedReceiptOrder(o)}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#059669",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              cursor: "pointer",
                              padding: 0,
                              display: "flex",
                              alignItems: "center",
                              gap: "0.25rem",
                            }}
                          >
                            <ImageIcon size={13} /> View Screenshot
                          </button>
                          <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Tap to inspect</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <strong style={{ fontSize: "0.85rem", display: "block", marginBottom: "0.5rem" }}>Items in this order:</strong>
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                      {o.items?.map((item) => (
                        <div key={item.id} style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontSize: "0.85rem" }}>
                          <img src={item.image} alt="" style={{ width: "32px", height: "32px", objectFit: "contain", borderRadius: "4px" }} />
                          <span style={{ flex: 1 }}>{item.product_name}</span>
                          <span style={{ color: "var(--text-muted)" }}>x{item.quantity}</span>
                          <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Payment Receipt Review Modal */}
      {selectedReceiptOrder && (
        <div
          onClick={() => setSelectedReceiptOrder(null)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "1rem",
            backdropFilter: "blur(2px)",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              maxWidth: "540px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "1.5rem",
              boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.25)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "0.75rem" }}>
              <div>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, margin: 0 }}>Payment Receipt Screenshot</h3>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                  Order #{selectedReceiptOrder.id} · {selectedReceiptOrder.full_name} · <strong>₹{Number(selectedReceiptOrder.total_amount).toLocaleString("en-IN")}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceiptOrder(null)}
                className="btn btn-outline btn-sm"
                style={{ padding: "0.3rem 0.6rem", fontSize: "0.85rem", cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            {selectedReceiptOrder.payment_utr && (
              <div style={{ backgroundColor: "#f0fdf4", padding: "0.75rem 1rem", borderRadius: "8px", border: "1px solid #bbf7d0", marginBottom: "1rem" }}>
                <span style={{ color: "#166534", fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", display: "block" }}>
                  Customer Submitted UTR / Ref No:
                </span>
                <strong style={{ fontFamily: "monospace", fontSize: "1.1rem", color: "#15803d", letterSpacing: "1px" }}>
                  {selectedReceiptOrder.payment_utr}
                </strong>
              </div>
            )}

            {selectedReceiptOrder.payment_receipt ? (
              <div style={{ textAlign: "center", backgroundColor: "#f8fafc", borderRadius: "10px", padding: "0.75rem", marginBottom: "1.25rem", border: "1px solid var(--border-color)" }}>
                <img
                  src={selectedReceiptOrder.payment_receipt.startsWith("http") ? selectedReceiptOrder.payment_receipt : `${API_BASE_URL}${selectedReceiptOrder.payment_receipt}`}
                  alt="Customer UPI payment screenshot"
                  style={{
                    maxWidth: "100%",
                    maxHeight: "55vh",
                    objectFit: "contain",
                    borderRadius: "8px",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                  }}
                />
                <div style={{ marginTop: "0.6rem" }}>
                  <a
                    href={selectedReceiptOrder.payment_receipt.startsWith("http") ? selectedReceiptOrder.payment_receipt : `${API_BASE_URL}${selectedReceiptOrder.payment_receipt}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--color-primary)",
                      fontWeight: 600,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "0.3rem",
                      textDecoration: "underline",
                    }}
                  >
                    Open original full photo <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ) : (
              <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
                No screenshot uploaded for this order.
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
              <button
                type="button"
                onClick={() => setSelectedReceiptOrder(null)}
                className="btn btn-outline"
                style={{ flex: 1 }}
              >
                Close
              </button>
              {selectedReceiptOrder.status === "Pending" && (
                <button
                  type="button"
                  onClick={() => {
                    handleStatusChange(selectedReceiptOrder.id, "Processing");
                    setSelectedReceiptOrder(null);
                  }}
                  className="btn btn-primary"
                  style={{ flex: 1.5, backgroundColor: "#059669" }}
                >
                  ✓ Confirm Payment & Process
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
