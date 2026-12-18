import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Package, ChevronRight, Clock, Truck, CheckCircle2, ShoppingBag, XCircle } from "lucide-react";
import LoadingSpinner from "../components/common/LoadingSpinner";
import api from "../api/client";

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/api/orders");
        setOrders(res.data);
      } catch (err) {
        console.error("Orders fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this order? This action cannot be undone."
    );
    if (!confirmed) return;

    try {
      setCancellingId(orderId);
      const res = await api.put(`/api/orders/${orderId}/cancel`);
      setOrders((prev) =>
        prev.map((ord) => (ord.id === orderId ? { ...ord, status: "Cancelled" } : ord))
      );
    } catch (err) {
      console.error("Cancel order error:", err);
      alert(err.response?.data?.detail || "Failed to cancel order. Please try again.");
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return <span className="badge badge-success"><CheckCircle2 size={12} /> Delivered</span>;
      case "shipped":
        return <span className="badge badge-primary"><Truck size={12} /> Shipped</span>;
      case "cancelled":
        return <span className="badge badge-danger"><XCircle size={12} /> Cancelled</span>;
      default:
        return <span className="badge badge-warning"><Clock size={12} /> {status || "Processing"}</span>;
    }
  };

  if (loading) return <LoadingSpinner message="Retrieving order history..." />;

  return (
    <div className="container" style={{ padding: "2.5rem 1.25rem 4rem 1.25rem" }}>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "1.75rem" }}>
        My Orders & Tracking ({orders.length})
      </h1>

      {orders.length === 0 ? (
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid var(--border-color)",
            borderRadius: "16px",
            padding: "4rem 2rem",
            textAlign: "center",
          }}
        >
          <ShoppingBag size={48} color="var(--text-light)" style={{ marginBottom: "1rem" }} />
          <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>
            No orders placed yet
          </h3>
          <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
            When you purchase products, your order status and invoice will appear here.
          </p>
          <Link to="/products" className="btn btn-primary">
            Explore Catalogue
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {orders.map((order) => (
            <div
              key={order.id}
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid var(--border-color)",
                borderRadius: "16px",
                overflow: "hidden",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              {/* Order Card Header */}
              <div
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  padding: "1rem 1.5rem",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "1rem",
                  borderBottom: "1px solid var(--border-color)",
                  fontSize: "0.85rem",
                }}
              >
                <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap" }}>
                  <div>
                    <span style={{ color: "var(--text-muted)", display: "block" }}>Order Placed</span>
                    <strong>{new Date(order.created_at || Date.now()).toLocaleDateString("en-IN")}</strong>
                  </div>
                  <div>
                    <span style={{ color: "var(--text-muted)", display: "block" }}>Total Amount</span>
                    <strong style={{ color: "var(--color-primary)" }}>
                      ₹{Number(order.total_amount).toLocaleString("en-IN")}
                    </strong>
                  </div>
                  <div>
                    <span style={{ color: "var(--text-muted)", display: "block" }}>Ship To</span>
                    <strong>{order.full_name}</strong>
                  </div>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexWrap: "wrap" }}>
                  {getStatusBadge(order.status)}
                  {["pending", "processing"].includes(order.status?.toLowerCase()) && (
                    <button
                      type="button"
                      onClick={() => handleCancelOrder(order.id)}
                      disabled={cancellingId === order.id}
                      className="btn btn-outline btn-sm"
                      style={{
                        borderColor: "#ef4444",
                        color: "#ef4444",
                        fontSize: "0.8rem",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                        cursor: cancellingId === order.id ? "not-allowed" : "pointer",
                      }}
                      title="Cancel this order"
                    >
                      <XCircle size={14} />
                      {cancellingId === order.id ? "Cancelling..." : "Cancel Order"}
                    </button>
                  )}
                  <Link
                    to={`/orders/${order.id}`}
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: "0.8rem" }}
                  >
                    View Invoice <ChevronRight size={14} />
                  </Link>
                </div>
              </div>

              {/* Order Items Preview */}
              <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                {order.items?.map((item) => (
                  <div key={item.id} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ width: "64px", height: "64px", padding: "0.25rem", backgroundColor: "#f8fafc", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <img src={item.image} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: "0.95rem", fontWeight: 700 }}>{item.product_name}</h4>
                      <p style={{ fontSize: "0.825rem", color: "var(--text-muted)" }}>
                        Quantity: {item.quantity} · Price: ₹{Number(item.price).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div style={{ textAlign: "right", fontWeight: 700 }}>
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
