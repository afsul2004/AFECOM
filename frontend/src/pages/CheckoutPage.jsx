import React, { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  ShieldCheck,
  Truck,
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  QrCode,
  UploadCloud,
  Image as ImageIcon,
  Check,
  X,
  Download,
  Smartphone,
  ExternalLink,
  ZoomIn,
  RefreshCw
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import api, { API_BASE_URL } from "../api/client";
import { handleProductImageError } from "../utils/imageFallback";

const CheckoutPage = () => {
  const { cart, cartSubtotal, discountTotal, finalTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    full_name: user?.name || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    district: "",
    pincode: "",
    payment_method: "Cash on Delivery",
  });

  // Receipt Upload & UPI States
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [paymentUtr, setPaymentUtr] = useState("");
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  if (cart.length === 0) {
    return (
      <div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>
        <h2>No items in cart to checkout</h2>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: "1rem" }}>
          Return to Shop
        </Link>
      </div>
    );
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file (PNG, JPG, JPEG, WebP) for the receipt.");
      return;
    }

    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
    setErrorMessage(null);
  };

  const removeReceipt = () => {
    setReceiptFile(null);
    setReceiptPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validate phone
    if (!/^[0-9]{10}$/.test(formData.phone.trim())) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    // Validate pincode
    if (!/^[0-9]{6}$/.test(formData.pincode.trim())) {
      setErrorMessage("Please enter a valid 6-digit delivery pincode.");
      return;
    }

    // If Online UPI QR is selected, check receipt
    if (formData.payment_method === "Online Payment (UPI QR)" && !receiptFile) {
      setErrorMessage("Please upload your UPI payment screenshot from your gallery before placing the order.");
      return;
    }

    setSubmitting(true);

    try {
      let receiptUrl = null;

      // 1. Upload receipt screenshot if provided
      if (receiptFile) {
        setUploadingReceipt(true);
        const receiptFormData = new FormData();
        receiptFormData.append("file", receiptFile);

        const uploadRes = await api.post("/api/orders/upload-receipt", receiptFormData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        receiptUrl = uploadRes.data.receipt_url;
        setUploadingReceipt(false);
      }

      // 2. Submit order payload
      const orderPayload = {
        full_name: formData.full_name,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        district: formData.district,
        pincode: formData.pincode,
        payment_method: formData.payment_method,
        payment_receipt: receiptUrl,
        payment_utr: paymentUtr.trim() || null,
        items: cart.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      };

      const res = await api.post("/api/orders", orderPayload);
      const placedOrder = res.data;

      // Clear cart
      clearCart();

      // Navigate to order confirmation
      navigate(`/order-success/${placedOrder.id}`, { state: { order: placedOrder } });
    } catch (err) {
      setErrorMessage(err.message || "Failed to process order. Please try again.");
    } finally {
      setSubmitting(false);
      setUploadingReceipt(false);
    }
  };

  return (
    <div className="container" style={{ padding: "2.5rem 1.25rem 4rem 1.25rem" }}>
      <Link
        to="/cart"
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "0.4rem",
          fontSize: "0.875rem",
          color: "var(--color-primary)",
          fontWeight: 600,
          marginBottom: "1.5rem",
        }}
      >
        <ArrowLeft size={16} /> Return to Cart
      </Link>

      <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "1.75rem" }}>
        Complete Delivery & Checkout
      </h1>

      {errorMessage && (
        <div
          style={{
            backgroundColor: "#fee2e2",
            color: "#991b1b",
            padding: "1rem",
            borderRadius: "10px",
            marginBottom: "1.5rem",
            display: "flex",
            alignItems: "center",
            gap: "0.75rem",
            fontSize: "0.9rem",
            fontWeight: 600,
          }}
        >
          <AlertCircle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="checkout-layout-grid">
        {/* Left Form: Delivery Address & Payment */}
        <div className="checkout-card">
          <h2 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Truck size={20} color="var(--color-primary)" /> Delivery Information
          </h2>

          <div className="form-grid-2col" style={{ marginBottom: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                Full Name *
              </label>
              <input
                type="text"
                name="full_name"
                required
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Receiver's name"
                className="form-control-input"
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                10-Digit Mobile Number *
              </label>
              <input
                type="tel"
                name="phone"
                required
                maxLength={10}
                value={formData.phone}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                className="form-control-input"
              />
            </div>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.4rem" }}>
              Flat, House No., Building, Street Address *
            </label>
            <textarea
              name="address"
              required
              rows={3}
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter complete street delivery address..."
              className="form-control-input"
              style={{ resize: "vertical" }}
            />
          </div>

          <div className="form-grid-3col" style={{ marginBottom: "1.75rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                City / Town *
              </label>
              <input
                type="text"
                name="city"
                required
                value={formData.city}
                onChange={handleChange}
                placeholder="City"
                className="form-control-input"
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                District / State *
              </label>
              <input
                type="text"
                name="district"
                required
                value={formData.district}
                onChange={handleChange}
                placeholder="District"
                className="form-control-input"
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                PIN Code *
              </label>
              <input
                type="text"
                name="pincode"
                required
                maxLength={6}
                value={formData.pincode}
                onChange={handleChange}
                placeholder="6 digits"
                className="form-control-input"
              />
            </div>
          </div>

          {/* Payment Method Selector */}
          <h2 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: "1rem" }}>Payment Method</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.5rem" }}>
            {/* Cash on Delivery (Default) */}
            <label
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "0.75rem",
                padding: "1rem",
                border: formData.payment_method === "Cash on Delivery" ? "2px solid var(--color-primary)" : "1px solid var(--border-color)",
                borderRadius: "12px",
                backgroundColor: formData.payment_method === "Cash on Delivery" ? "var(--color-primary-light)" : "#ffffff",
                cursor: "pointer",
                transition: "all var(--transition-fast)",
              }}
            >
              <input
                type="radio"
                name="payment_method"
                value="Cash on Delivery"
                checked={formData.payment_method === "Cash on Delivery"}
                onChange={handleChange}
                style={{ marginTop: "4px" }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: "0.95rem" }}>Cash on Delivery (COD)</strong>
                  <span className="badge badge-primary" style={{ fontSize: "0.7rem" }}>Default</span>
                </div>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "block", marginTop: "0.2rem" }}>
                  Pay with cash or UPI upon package handover at your doorstep.
                </span>
              </div>
            </label>

            {/* Online Payment (UPI QR) */}
            <label
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "0.75rem",
                padding: "1rem",
                border: formData.payment_method === "Online Payment (UPI QR)" ? "2px solid var(--color-primary)" : "1px solid var(--border-color)",
                borderRadius: "12px",
                backgroundColor: formData.payment_method === "Online Payment (UPI QR)" ? "var(--color-primary-light)" : "#ffffff",
                cursor: "pointer",
                transition: "all var(--transition-fast)",
              }}
            >
              <input
                type="radio"
                name="payment_method"
                value="Online Payment (UPI QR)"
                checked={formData.payment_method === "Online Payment (UPI QR)"}
                onChange={handleChange}
                style={{ marginTop: "4px" }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                  <strong style={{ fontSize: "0.95rem" }}>Online Payment — UPI QR (Instant & Zero Extra Fee)</strong>
                  <span className="badge badge-success" style={{ fontSize: "0.7rem" }}>Fastest Verification</span>
                </div>
                <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "block", marginTop: "0.2rem" }}>
                  Pay via Google Pay, PhonePe, Paytm, BHIM, or any UPI app, then upload your receipt screenshot.
                </span>
              </div>
            </label>
          </div>

          {/* UPI QR & Receipt Upload Box (Shown when Online Payment is selected) */}
          {formData.payment_method === "Online Payment (UPI QR)" && (
            <div className="upi-payment-box">
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                <QrCode size={22} color="var(--color-primary)" />
                <h3 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0 }}>
                  Scan & Pay with Any UPI App
                </h3>
              </div>

              {/* QR Display Card */}
              <div className="upi-qr-card">
                <div style={{ textAlign: "center", marginBottom: "1rem" }}>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "block" }}>Payable Amount</span>
                  <span style={{ fontSize: "1.75rem", fontWeight: 800, color: "var(--color-primary)" }}>
                    ₹{finalTotal.toLocaleString("en-IN")}
                  </span>
                </div>

                {/* The QR Code Image */}
                <div className="upi-qr-frame">
                  <img
                    src="/payment-qr.jpg"
                    alt="AF ECOM UPI Payment QR Code"
                    className="upi-qr-img"
                  />
                </div>

                {/* UPI Supported Apps Bar */}
                <div style={{ marginTop: "1rem", textAlign: "center" }}>
                  <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.4rem" }}>
                    Accepted on all apps:
                  </p>
                  <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center", flexWrap: "wrap" }}>
                    <span className="badge badge-primary" style={{ fontSize: "0.75rem" }}>Google Pay</span>
                    <span className="badge badge-primary" style={{ fontSize: "0.75rem" }}>PhonePe</span>
                    <span className="badge badge-primary" style={{ fontSize: "0.75rem" }}>Paytm</span>
                    <span className="badge badge-primary" style={{ fontSize: "0.75rem" }}>BHIM UPI</span>
                  </div>
                </div>

                <a
                  href="/payment-qr.jpg"
                  download="af-ecom-payment-qr.jpg"
                  className="btn btn-outline btn-sm"
                  style={{ marginTop: "1rem", display: "inline-flex", alignItems: "center", gap: "0.35rem" }}
                >
                  <Download size={14} /> Download QR Code
                </a>
              </div>

              {/* Step-by-Step Payment Steps */}
              <div
                style={{
                  backgroundColor: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  borderRadius: "12px",
                  padding: "1rem 1.25rem",
                  marginBottom: "1.5rem",
                  fontSize: "0.85rem",
                  color: "#1e3a8a",
                }}
              >
                <strong style={{ display: "block", marginBottom: "0.4rem" }}>Instructions:</strong>
                <ol style={{ paddingLeft: "1.25rem", lineHeight: 1.6, margin: 0 }}>
                  <li>Scan the QR code above using your Google Pay / PhonePe / Paytm app.</li>
                  <li>Transfer exact amount: <strong>₹{finalTotal.toLocaleString("en-IN")}</strong>.</li>
                  <li>Take a screenshot of the payment receipt / successful payment screen.</li>
                  <li>Upload the screenshot from your gallery below.</li>
                </ol>
              </div>

              {/* Screenshot Upload from Gallery */}
              <div style={{ marginBottom: "1.25rem" }}>
                <label style={{ display: "block", fontSize: "0.9rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                  Upload Payment Receipt Screenshot * (From Gallery / Photos)
                </label>

                {/* Hidden File Input */}
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                  id="receipt-file-input"
                />

                {!receiptPreview ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="receipt-dropzone"
                    role="button"
                    tabIndex={0}
                  >
                    <UploadCloud size={38} color="var(--color-primary)" style={{ margin: "0 auto 0.5rem auto" }} />
                    <p style={{ fontSize: "0.95rem", fontWeight: 700, margin: "0 0 0.25rem 0", color: "var(--color-primary)" }}>
                      Tap to Choose Screenshot from Gallery
                    </p>
                    <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", margin: 0 }}>
                      Supports PNG, JPG, JPEG, WebP from camera or photo library
                    </p>
                  </div>
                ) : (
                  <div className="receipt-preview-card">
                    {/* Header bar with status badge and responsive buttons */}
                    <div className="receipt-preview-header">
                      <span
                        className="badge badge-success"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "0.35rem",
                          fontSize: "0.8rem",
                          padding: "0.35rem 0.65rem",
                        }}
                      >
                        <CheckCircle2 size={15} /> Screenshot Attached Ready
                      </span>

                      <div className="receipt-preview-actions">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="btn btn-outline btn-sm"
                          style={{
                            fontSize: "0.8rem",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.3rem",
                          }}
                        >
                          <RefreshCw size={13} /> Change
                        </button>
                        <button
                          type="button"
                          onClick={removeReceipt}
                          className="btn btn-outline btn-sm"
                          style={{
                            borderColor: "#ef4444",
                            color: "#ef4444",
                            fontSize: "0.8rem",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "0.3rem",
                          }}
                        >
                          <X size={14} /> Remove
                        </button>
                      </div>
                    </div>

                    {/* Screenshot image container */}
                    <div
                      className="receipt-preview-frame"
                      onClick={() => setPreviewModalOpen(true)}
                      title="Tap to preview full screenshot"
                    >
                      <img
                        src={receiptPreview}
                        alt="Payment Receipt Preview"
                        className="receipt-preview-img"
                      />
                      <div className="receipt-preview-overlay-btn">
                        <ZoomIn size={13} /> Tap to Zoom / Inspect
                      </div>
                    </div>

                    {/* File info footer */}
                    <div className="receipt-preview-footer">
                      <span
                        style={{
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                          maxWidth: "240px",
                          fontWeight: 600,
                        }}
                      >
                        📄 {receiptFile?.name}
                      </span>
                      <span>{receiptFile?.size ? `${(receiptFile.size / 1024).toFixed(1)} KB` : ""}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Optional UTR / Reference ID */}
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.4rem" }}>
                  UPI Reference / UTR Number (Optional)
                </label>
                <input
                  type="text"
                  value={paymentUtr}
                  onChange={(e) => setPaymentUtr(e.target.value)}
                  placeholder="e.g. 12-digit UTR from payment receipt"
                  className="form-control-input"
                />
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.25rem", display: "block" }}>
                  Helps our accounts desk verify your transaction within minutes.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right Summary Card */}
        <aside className="checkout-summary-card">
          <h2 style={{ fontSize: "1.15rem", fontWeight: 800, marginBottom: "1.25rem", borderBottom: "1px solid var(--border-color)", paddingBottom: "0.75rem" }}>
            Order Summary
          </h2>

          <div style={{ maxHeight: "240px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "0.75rem", marginBottom: "1.25rem" }}>
            {cart.map((item) => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <img src={item.image_url} alt="" style={{ width: "32px", height: "32px", objectFit: "contain" }} onError={handleProductImageError} />
                  <span style={{ fontWeight: 600 }}>{item.name.substring(0, 22)}...</span>
                  <span style={{ color: "var(--text-muted)" }}>x{item.quantity}</span>
                </div>
                <strong>₹{(item.price * item.quantity).toLocaleString("en-IN")}</strong>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem", fontSize: "0.9rem", borderTop: "1px solid var(--border-color)", paddingTop: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Subtotal</span>
              <span>₹{cartSubtotal.toLocaleString("en-IN")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span style={{ color: "var(--text-muted)" }}>Delivery</span>
              <span style={{ color: "var(--color-success)", fontWeight: 700 }}>FREE</span>
            </div>
            {discountTotal > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--color-success)", fontWeight: 700 }}>
                <span>Promotional Discount</span>
                <span>- ₹{discountTotal.toLocaleString("en-IN")}</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.2rem", fontWeight: 800, borderTop: "1.5px dashed var(--border-color)", paddingTop: "0.75rem" }}>
              <span>Total Payable</span>
              <span style={{ color: "var(--color-primary)" }}>₹{finalTotal.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary btn-lg"
            style={{ width: "100%", marginTop: "1.5rem" }}
          >
            {submitting
              ? uploadingReceipt
                ? "Uploading Receipt..."
                : "Confirming Order..."
              : `Place Order (₹${finalTotal.toLocaleString("en-IN")})`}
          </button>

          <p style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "1rem" }}>
            <ShieldCheck size={14} color="var(--color-success)" /> Trusted Database Price Verification
          </p>
        </aside>
      </form>

      {/* Customer Fullscreen Screenshot Preview Modal */}
      {previewModalOpen && receiptPreview && (
        <div
          onClick={() => setPreviewModalOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.85)",
            backdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 99999,
            padding: "1rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              maxWidth: "520px",
              width: "100%",
              maxHeight: "92vh",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.35)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0.85rem 1.25rem",
                borderBottom: "1px solid var(--border-color)",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1rem", fontWeight: 800, margin: 0 }}>Payment Screenshot Preview</h3>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Verify your payment amount and reference number
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="btn btn-outline btn-sm"
                style={{ padding: "0.3rem 0.6rem" }}
              >
                <X size={16} />
              </button>
            </div>

            <div
              style={{
                padding: "1rem",
                backgroundColor: "#0b1329",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                overflowY: "auto",
                maxHeight: "65vh",
              }}
            >
              <img
                src={receiptPreview}
                alt="Payment screenshot full"
                style={{
                  maxWidth: "100%",
                  maxHeight: "60vh",
                  objectFit: "contain",
                  borderRadius: "8px",
                }}
              />
            </div>

            <div
              style={{
                padding: "0.85rem 1.25rem",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#ffffff",
                borderTop: "1px solid var(--border-color)",
                gap: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setPreviewModalOpen(false);
                  fileInputRef.current?.click();
                }}
                className="btn btn-outline btn-sm"
                style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
              >
                <RefreshCw size={13} /> Change Screenshot
              </button>
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="btn btn-primary btn-sm"
              >
                Looks Good
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CheckoutPage;
