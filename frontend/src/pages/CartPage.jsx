import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { Trash2, ArrowRight, ShoppingBag, ShieldCheck, Sparkles } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { handleProductImageError } from "../utils/imageFallback";

const CartPage = () => {
  const { cart, updateQuantity, removeFromCart, cartSubtotal, discountTotal, finalTotal } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="container" style={{ padding: "5rem 1.25rem", textAlign: "center" }}>
        <div className="cart-empty-box">
          <div className="cart-empty-icon-wrap">
            <ShoppingBag size={36} color="var(--color-primary)" />
          </div>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 800, marginBottom: "0.5rem" }}>
            Your Cart is Empty
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1.75rem" }}>
            Explore our curated collection and add the latest tech, fashion, and home essentials.
          </p>
          <Link to="/products" className="btn btn-primary btn-lg" style={{ width: "100%" }}>
            Start Shopping Now <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckoutClick = () => {
    if (!user) {
      navigate("/login?redirect=/checkout");
    } else {
      navigate("/checkout");
    }
  };

  return (
    <div className="container cart-page-container">
      <h1 className="cart-page-title">
        Shopping Cart ({cart.length} {cart.length === 1 ? "item" : "items"})
      </h1>

      <div className="cart-layout-grid">
        {/* Cart Items List */}
        <div className="cart-items-list">
          {cart.map((item) => (
            <div key={item.id} className="cart-item-card">
              {/* Product Thumbnail */}
              <Link to={`/product/${item.id}`} className="cart-item-thumb">
                <img src={item.image_url} alt={item.name} onError={handleProductImageError} />
              </Link>

              {/* Item Info */}
              <div className="cart-item-info">
                <span className="cart-item-brand">{item.brand}</span>
                <Link to={`/product/${item.id}`}>
                  <h3 className="cart-item-title">{item.name}</h3>
                </Link>
                <div className="cart-item-price-row">
                  <span className="cart-item-current-price">
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </span>
                  {item.original_price > item.price && (
                    <span className="cart-item-original-price">
                      ₹{Number(item.original_price).toLocaleString("en-IN")}
                    </span>
                  )}
                </div>
              </div>

              {/* Action Controls Row (Responsive on Mobile) */}
              <div className="cart-item-actions-row">
                {/* Quantity Controls */}
                <div className="cart-item-stepper">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, -1)}
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.id, 1)}
                    disabled={item.quantity >= item.stock}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                {/* Item Total & Remove */}
                <div className="cart-item-total-remove">
                  <p className="cart-item-subtotal-price">
                    ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                  </p>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="cart-item-remove-btn"
                  >
                    <Trash2 size={14} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Price Details Aside */}
        <aside className="cart-summary-aside">
          <h2 className="cart-summary-title">Price Breakdown</h2>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem", fontSize: "0.95rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Items Subtotal</span>
              <span style={{ fontWeight: 600 }}>₹{cartSubtotal.toLocaleString("en-IN")}</span>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Delivery Charges</span>
              <span style={{ color: "var(--color-success)", fontWeight: 700 }}>FREE</span>
            </div>

            {discountTotal > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--color-success)", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                  <Sparkles size={14} /> Promotional Discount
                </span>
                <span style={{ color: "var(--color-success)", fontWeight: 700 }}>
                  - ₹{discountTotal.toLocaleString("en-IN")}
                </span>
              </div>
            )}

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                borderTop: "1.5px dashed var(--border-color)",
                paddingTop: "1rem",
                marginTop: "0.5rem",
                fontSize: "1.25rem",
                fontWeight: 800,
              }}
            >
              <span>Total Payable</span>
              <span style={{ color: "var(--color-primary)" }}>
                ₹{finalTotal.toLocaleString("en-IN")}
              </span>
            </div>
          </div>

          {discountTotal > 0 && (
            <p
              style={{
                backgroundColor: "#ecfdf5",
                color: "#065f46",
                fontSize: "0.825rem",
                fontWeight: 700,
                padding: "0.6rem 0.85rem",
                borderRadius: "8px",
                margin: "1.25rem 0",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
              }}
            >
              🎉 You will save ₹{discountTotal.toLocaleString("en-IN")} on this order!
            </p>
          )}

          <button
            onClick={handleCheckoutClick}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", marginTop: discountTotal > 0 ? "0" : "1.5rem" }}
          >
            Proceed to Checkout <ArrowRight size={18} />
          </button>

          <p style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "1rem" }}>
            <ShieldCheck size={14} color="var(--color-success)" /> Safe and Secure 256-bit Encrypted Checkout
          </p>
        </aside>
      </div>

      {/* Mobile Sticky Checkout Bar */}
      <div className="mobile-cart-sticky-bar">
        <div>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block" }}>Total Amount</span>
          <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--color-primary)" }}>
            ₹{finalTotal.toLocaleString("en-IN")}
          </span>
        </div>
        <button
          onClick={handleCheckoutClick}
          className="btn btn-primary"
          style={{ padding: "0.75rem 1.5rem", fontSize: "0.95rem" }}
        >
          Checkout <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default CartPage;
