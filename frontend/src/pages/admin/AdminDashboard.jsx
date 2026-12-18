import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { DollarSign, ShoppingBag, Package, Users, Clock, ShieldCheck, ArrowRight, RefreshCw, XCircle, CheckCircle2, Truck } from "lucide-react";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import api from "../../api/client";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);
  const [error, setError] = useState(null);

  const fetchAdminData = async () => {
    try {
      setRefreshing(true);
      setError(null);
      const [statsRes, ordersRes] = await Promise.all([
        api.get("/api/admin/stats"),
        api.get("/api/admin/orders"),
      ]);
      setStats(statsRes.data);
      setRecentOrders(ordersRes.data.slice(0, 5));
    } catch (err) {
      console.error("Admin dashboard fetch error:", err);
      setError(err.response?.data?.detail || "Failed to load administrative metrics. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleQuickCancel = async (orderId) => {
    if (!window.confirm(`Are you sure you want to cancel order #${orderId}? Stock will be replenished and order will be excluded from revenue.`)) {
      return;
    }
    try {
      setCancellingId(orderId);
      await api.put(`/api/admin/orders/${orderId}/status`, { status: "Cancelled" });
      await fetchAdminData();
    } catch (err) {
      console.error("Quick cancel error:", err);
      alert(err.response?.data?.detail || "Failed to cancel order");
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
        return <span className="badge badge-warning"><Clock size={12} /> {status || "Pending"}</span>;
    }
  };

  if (loading) return <LoadingSpinner message="Loading administrative metrics..." />;

  return (
    <div className="container" style={{ padding: "2.5rem 1.25rem 4rem 1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <span className="badge badge-warning" style={{ marginBottom: "0.5rem" }}>
            <ShieldCheck size={14} /> AF ECOM Administration
          </span>
          <h1 style={{ fontSize: "1.85rem", fontWeight: 800 }}>Store Overview & Performance</h1>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            onClick={fetchAdminData}
            disabled={refreshing}
            className="btn btn-outline"
            style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
            title="Refresh metrics and recent orders"
          >
            <RefreshCw size={15} style={{ animation: refreshing ? "spin 1s linear infinite" : "none" }} />
            {refreshing ? "Refreshing..." : "Refresh Metrics"}
          </button>
          <Link to="/admin/products" className="btn btn-outline">
            Manage Products
          </Link>
          <Link to="/admin/orders" className="btn btn-primary">
            Manage Orders
          </Link>
        </div>
      </div>

      {error && (
        <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fecaca", borderRadius: "12px", padding: "1rem 1.5rem", marginBottom: "2rem", color: "#b91c1c", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span><strong>Error:</strong> {error}</span>
          <button onClick={fetchAdminData} className="btn btn-outline btn-sm" style={{ borderColor: "#b91c1c", color: "#b91c1c" }}>Retry</button>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1.25rem",
          marginBottom: "2.5rem",
        }}
      >
        {/* Delivered Order Value */}
        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "1.5rem", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#059669", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>Delivered Order Value</span>
            <CheckCircle2 size={20} />
          </div>
          <h3 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#059669" }}>
            ₹{Number(stats?.delivered_order_value || 0).toLocaleString("en-IN")}
          </h3>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem", display: "block" }}>
            {stats?.delivered_orders || 0} orders delivered & completed
          </span>
        </div>

        {/* Active Order Value */}
        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "1.5rem", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#2563eb", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>Active Order Value</span>
            <Package size={20} />
          </div>
          <h3 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#2563eb" }}>
            ₹{Number(stats?.active_order_value || 0).toLocaleString("en-IN")}
          </h3>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem", display: "block" }}>
            Pipeline ({stats?.active_orders_count || 0} orders: Pending, Processing, Shipped)
          </span>
        </div>

        {/* Cancelled Order Value */}
        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "1.5rem", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#dc2626", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>Cancelled Order Value</span>
            <XCircle size={20} />
          </div>
          <h3 style={{ fontSize: "1.75rem", fontWeight: 800, color: "#dc2626" }}>
            ₹{Number(stats?.cancelled_order_value || 0).toLocaleString("en-IN")}
          </h3>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem", display: "block" }}>
            {stats?.cancelled_orders || 0} orders cancelled (stock restored)
          </span>
        </div>

        {/* Actual Collected Revenue */}
        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "1.5rem", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#64748b", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>Collected Revenue</span>
            <DollarSign size={20} />
          </div>
          <h3 style={{ fontSize: "1.5rem", fontWeight: 800, color: "#64748b" }}>
            {stats?.collected_revenue !== null && stats?.collected_revenue !== undefined
              ? `₹${Number(stats.collected_revenue).toLocaleString("en-IN")}`
              : "Not Available"}
          </h3>
          <span style={{ fontSize: "0.75rem", color: "#d97706", marginTop: "0.25rem", display: "block" }}>
            Requires payment gateway verification
          </span>
        </div>

        {/* Catalog Products */}
        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "1.5rem", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#7c3aed", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>Catalog Products</span>
            <ShoppingBag size={20} />
          </div>
          <h3 style={{ fontSize: "1.75rem", fontWeight: 800 }}>{stats?.total_products || 0}</h3>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem", display: "block" }}>
            Active catalog items
          </span>
        </div>

        {/* Registered Customers */}
        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "14px", padding: "1.5rem", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", color: "#475569", marginBottom: "0.5rem" }}>
            <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)" }}>Total Customers</span>
            <Users size={20} />
          </div>
          <h3 style={{ fontSize: "1.75rem", fontWeight: 800 }}>{stats?.total_users || 0}</h3>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem", display: "block" }}>
            {stats?.all_orders || 0} total orders placed
          </span>
        </div>
      </div>

      {/* Recent Orders Overview */}
      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid var(--border-color)",
          borderRadius: "16px",
          padding: "1.75rem",
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "0.75rem" }}>
          <div>
            <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>Recent Orders</h2>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Showing latest orders. Cancelling an order automatically updates metrics and restocks inventory.</p>
          </div>
          <Link to="/admin/orders" className="btn btn-outline btn-sm">
            View All Orders <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem", textAlign: "left" }}>
            <thead>
              <tr style={{ borderBottom: "1.5px solid var(--border-color)", color: "var(--text-muted)" }}>
                <th style={{ padding: "0.75rem 1rem" }}>Order ID</th>
                <th style={{ padding: "0.75rem 1rem" }}>Customer</th>
                <th style={{ padding: "0.75rem 1rem" }}>Date</th>
                <th style={{ padding: "0.75rem 1rem" }}>Payment</th>
                <th style={{ padding: "0.75rem 1rem" }}>Total</th>
                <th style={{ padding: "0.75rem 1rem" }}>Status</th>
                <th style={{ padding: "0.75rem 1rem", textAlign: "right" }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", padding: "2rem", color: "var(--text-muted)" }}>
                    No recent orders found.
                  </td>
                </tr>
              ) : (
                recentOrders.map((o) => (
                  <tr key={o.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <td style={{ padding: "0.75rem 1rem", fontWeight: 700 }}>#{o.id}</td>
                    <td style={{ padding: "0.75rem 1rem" }}>{o.full_name}</td>
                    <td style={{ padding: "0.75rem 1rem", color: "var(--text-muted)" }}>
                      {new Date(o.created_at || Date.now()).toLocaleDateString("en-IN")}
                    </td>
                    <td style={{ padding: "0.75rem 1rem" }}>{o.payment_method}</td>
                    <td style={{ padding: "0.75rem 1rem", fontWeight: 700, color: o.status === "Cancelled" ? "#9ca3af" : "var(--color-primary)", textDecoration: o.status === "Cancelled" ? "line-through" : "none" }}>
                      ₹{Number(o.total_amount).toLocaleString("en-IN")}
                    </td>
                    <td style={{ padding: "0.75rem 1rem" }}>
                      {getStatusBadge(o.status)}
                    </td>
                    <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                      {["pending", "processing"].includes(o.status?.toLowerCase()) ? (
                        <button
                          type="button"
                          onClick={() => handleQuickCancel(o.id)}
                          disabled={cancellingId === o.id}
                          className="btn btn-outline btn-sm"
                          style={{
                            borderColor: "#ef4444",
                            color: "#ef4444",
                            fontSize: "0.75rem",
                            padding: "0.25rem 0.6rem",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.25rem",
                          }}
                        >
                          <XCircle size={13} />
                          {cancellingId === o.id ? "Cancelling..." : "Cancel"}
                        </button>
                      ) : (
                        <Link
                          to={`/orders/${o.id}`}
                          className="btn btn-outline btn-sm"
                          style={{ fontSize: "0.75rem", padding: "0.25rem 0.6rem" }}
                        >
                          Invoice
                        </Link>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
