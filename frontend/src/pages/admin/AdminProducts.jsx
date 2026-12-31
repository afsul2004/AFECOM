import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Edit3,
  X,
  Check,
  AlertCircle,
  UploadCloud,
  Image as ImageIcon,
  Smartphone,
  Link as LinkIcon,
  CheckCircle2,
  Camera,
} from "lucide-react";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import api from "../../api/client";
import { handleProductImageError } from "../../utils/imageFallback";

const categories = [
  { label: "Mobiles", value: "mobiles" },
  { label: "Electronics & Laptops", value: "electronics" },
  { label: "Audio & Cameras", value: "audio-cameras" },
  { label: "Fashion & Apparel", value: "fashion" },
  { label: "Watches", value: "watches" },
  { label: "Bags & Sunglasses", value: "bags-sunglasses" },
  { label: "TV & Appliances", value: "tv-appliances" },
  { label: "Furniture", value: "furniture" },
  { label: "Grocery", value: "grocery" },
];

const initialForm = {
  name: "",
  brand: "",
  category_slug: "mobiles",
  price: "",
  original_price: "",
  stock: "50",
  image_url: "",
  description: "",
  is_featured: false,
};

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState(initialForm);
  const [imageSourceMode, setImageSourceMode] = useState("device"); // "device" | "url"
  const [uploadingImage, setUploadingImage] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/api/products?limit=500");
      setProducts(res.data);
    } catch (err) {
      console.error("Products error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData(initialForm);
    setImagePreview(null);
    setImageSourceMode("device");
    setError(null);
    setShowModal(true);
  };

  const handleOpenEdit = (p) => {
    setEditingProduct(p);
    setFormData({
      name: p.name || "",
      brand: p.brand || "",
      category_slug: p.category_slug || "mobiles",
      price: p.price ? String(p.price) : "",
      original_price: p.original_price ? String(p.original_price) : "",
      stock: p.stock !== undefined ? String(p.stock) : "50",
      image_url: p.image_url || "",
      description: p.description || "",
      is_featured: Boolean(p.is_featured),
    });
    setImagePreview(p.image_url || null);
    setImageSourceMode(p.image_url?.includes("/uploads/") ? "device" : "url");
    setError(null);
    setShowModal(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 15 * 1024 * 1024) {
      alert("Please choose a photo smaller than 15MB.");
      return;
    }

    // Instant local preview
    const localUrl = URL.createObjectURL(file);
    setImagePreview(localUrl);

    const body = new FormData();
    body.append("file", file);

    try {
      setUploadingImage(true);
      const res = await api.post("/api/admin/upload-image", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setFormData((prev) => ({ ...prev, image_url: res.data.image_url }));
    } catch (err) {
      console.error("Image upload error:", err);
      alert(err.response?.data?.detail || err.message || "Failed to upload image from device.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDelete = async (productId) => {
    if (window.confirm("Are you sure you want to permanently delete this product?")) {
      try {
        await api.delete(`/api/admin/products/${productId}`);
        setProducts(products.filter((p) => p.id !== productId));
      } catch (err) {
        alert(err.message || "Failed to delete product");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!formData.image_url) {
      setError("Please upload an image from your device or provide an image URL.");
      return;
    }

    try {
      const payload = {
        name: formData.name,
        brand: formData.brand,
        category_slug: formData.category_slug,
        price: parseFloat(formData.price),
        original_price: parseFloat(formData.original_price || formData.price),
        stock: parseInt(formData.stock),
        image_url: formData.image_url,
        description: formData.description,
        is_featured: Boolean(formData.is_featured),
      };

      if (editingProduct) {
        const res = await api.put(`/api/admin/products/${editingProduct.id}`, payload);
        setProducts(products.map((p) => (p.id === editingProduct.id ? res.data : p)));
      } else {
        const res = await api.post("/api/admin/products", payload);
        setProducts([res.data, ...products]);
      }

      setShowModal(false);
      setEditingProduct(null);
      setFormData(initialForm);
      setImagePreview(null);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || "Failed to save product");
    }
  };

  return (
    <div className="container" style={{ padding: "2.5rem 1.25rem 4rem 1.25rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <Link to="/admin" style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", color: "var(--color-primary)", fontWeight: 600, marginBottom: "0.5rem" }}>
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Manage Catalog Products ({products.length})</h1>
        </div>

        <button onClick={handleOpenAdd} className="btn btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
          <Plus size={18} /> Add New Product
        </button>
      </div>

      {loading ? (
        <LoadingSpinner message="Loading catalog..." />
      ) : (
        <div style={{ backgroundColor: "#ffffff", border: "1px solid var(--border-color)", borderRadius: "16px", overflow: "hidden", boxShadow: "var(--shadow-sm)" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.875rem", textAlign: "left" }}>
              <thead>
                <tr style={{ borderBottom: "1.5px solid var(--border-color)", color: "var(--text-muted)", backgroundColor: "var(--bg-subtle)" }}>
                  <th style={{ padding: "0.85rem 1rem" }}>Image</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Product Name</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Brand</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Category</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Price</th>
                  <th style={{ padding: "0.85rem 1rem" }}>Stock</th>
                  <th style={{ padding: "0.85rem 1rem", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} style={{ borderBottom: "1px solid var(--border-color)" }}>
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <img src={p.image_url} alt="" style={{ width: "42px", height: "42px", objectFit: "contain", borderRadius: "6px", backgroundColor: "#f8fafc", padding: "2px" }} onError={handleProductImageError} />
                    </td>
                    <td style={{ padding: "0.75rem 1rem", fontWeight: 700 }}>
                      <Link to={`/product/${p.id}`} style={{ color: "var(--text-main)" }}>
                        {p.name}
                      </Link>
                    </td>
                    <td style={{ padding: "0.75rem 1rem" }}>{p.brand}</td>
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <span className="badge badge-primary">{p.category_slug}</span>
                    </td>
                    <td style={{ padding: "0.75rem 1rem", fontWeight: 700, color: "var(--color-primary)" }}>
                      ₹{Number(p.price).toLocaleString("en-IN")}
                    </td>
                    <td style={{ padding: "0.75rem 1rem" }}>
                      <span className={`badge ${p.stock > 0 ? "badge-success" : "badge-danger"}`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td style={{ padding: "0.75rem 1rem", textAlign: "right" }}>
                      <div style={{ display: "inline-flex", gap: "0.4rem" }}>
                        <button
                          onClick={() => handleOpenEdit(p)}
                          style={{ color: "var(--color-primary)", padding: "0.35rem 0.5rem", borderRadius: "6px", border: "1px solid var(--border-color)", cursor: "pointer", background: "none" }}
                          title="Edit product"
                        >
                          <Edit3 size={15} />
                        </button>
                        <button
                          onClick={() => handleDelete(p.id)}
                          style={{ color: "var(--color-danger)", padding: "0.35rem 0.5rem", borderRadius: "6px", border: "1px solid #fecaca", cursor: "pointer", background: "none" }}
                          title="Delete product"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Add / Edit Modal */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
        >
          <div
            style={{
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              maxWidth: "620px",
              width: "100%",
              maxHeight: "90vh",
              overflowY: "auto",
              padding: "2rem",
              boxShadow: "var(--shadow-xl)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>
                {editingProduct ? `Edit Product #${editingProduct.id}` : "Create New Product"}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                style={{ color: "var(--text-muted)", background: "none", border: "none", cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>

            {error && (
              <p style={{ color: "#b91c1c", backgroundColor: "#fee2e2", padding: "0.75rem", borderRadius: "8px", fontSize: "0.85rem", marginBottom: "1rem" }}>
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. OnePlus 13 Pro 5G"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  style={{ width: "100%", padding: "0.6rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Brand Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. OnePlus"
                    value={formData.brand}
                    onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Category *
                  </label>
                  <select
                    value={formData.category_slug}
                    onChange={(e) => setFormData({ ...formData, category_slug: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
                  >
                    {categories.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Selling Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    step="0.01"
                    placeholder="84999"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Original Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="89999"
                    value={formData.original_price}
                    onChange={(e) => setFormData({ ...formData, original_price: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                    Stock Units *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="50"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    style={{ width: "100%", padding: "0.6rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
                  />
                </div>
              </div>

              {/* Product Image Section with Mobile Album & URL Options */}
              <div style={{ backgroundColor: "#f8fafc", padding: "1.15rem", borderRadius: "12px", border: "1px solid var(--border-color)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", flexWrap: "wrap", gap: "0.5rem" }}>
                  <label style={{ fontSize: "0.875rem", fontWeight: 700, margin: 0 }}>
                    Product Image *
                  </label>

                  {/* Mode Tabs */}
                  <div style={{ display: "flex", gap: "0.4rem" }}>
                    <button
                      type="button"
                      onClick={() => setImageSourceMode("device")}
                      className={`btn btn-sm ${imageSourceMode === "device" ? "btn-primary" : "btn-outline"}`}
                      style={{
                        fontSize: "0.78rem",
                        padding: "0.3rem 0.65rem",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                      }}
                    >
                      <Smartphone size={13} /> Mobile Album / Device
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageSourceMode("url")}
                      className={`btn btn-sm ${imageSourceMode === "url" ? "btn-primary" : "btn-outline"}`}
                      style={{
                        fontSize: "0.78rem",
                        padding: "0.3rem 0.65rem",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.3rem",
                      }}
                    >
                      <LinkIcon size={13} /> Image Web URL
                    </button>
                  </div>
                </div>

                {imageSourceMode === "device" ? (
                  <div>
                    {/* Hidden Native File Input (accepts camera and photo album on mobile) */}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      style={{ display: "none" }}
                    />

                    <div
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        border: "2px dashed var(--border-color)",
                        borderRadius: "10px",
                        padding: "1.5rem 1rem",
                        textAlign: "center",
                        cursor: "pointer",
                        backgroundColor: "#ffffff",
                        transition: "all 0.2s ease",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "var(--color-primary)")}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "var(--border-color)")}
                    >
                      <div style={{ display: "flex", justifyContent: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                        <UploadCloud size={28} color="var(--color-primary)" />
                        <Camera size={28} color="var(--color-primary)" />
                      </div>
                      <p style={{ fontWeight: 700, fontSize: "0.9rem", marginBottom: "0.25rem", color: "var(--text-main)" }}>
                        {uploadingImage ? "Uploading photo from device..." : "Tap to Choose from Mobile Photo Album or Camera"}
                      </p>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: 0 }}>
                        Supports JPG, PNG, WebP, GIF from mobile gallery or computer files
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <input
                      type="url"
                      placeholder="https://images.example.com/product.jpg"
                      value={formData.image_url}
                      onChange={(e) => {
                        setFormData({ ...formData, image_url: e.target.value });
                        setImagePreview(e.target.value);
                      }}
                      style={{
                        width: "100%",
                        padding: "0.6rem 0.85rem",
                        borderRadius: "8px",
                        border: "1.5px solid var(--border-color)",
                        backgroundColor: "#ffffff",
                      }}
                    />
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "0.3rem", display: "block" }}>
                      Paste a direct link to any image hosted on the web
                    </span>
                  </div>
                )}

                {/* Selected Image Preview Thumbnail */}
                {(formData.image_url || imagePreview) && (
                  <div
                    style={{
                      marginTop: "0.85rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.85rem",
                      backgroundColor: "#ffffff",
                      padding: "0.65rem 0.85rem",
                      borderRadius: "8px",
                      border: "1px solid var(--border-color)",
                    }}
                  >
                    <div
                      style={{
                        width: "50px",
                        height: "50px",
                        borderRadius: "6px",
                        overflow: "hidden",
                        backgroundColor: "#f8fafc",
                        border: "1px solid var(--border-color)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <img
                        src={imagePreview || formData.image_url}
                        alt="Preview"
                        style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: "0.825rem", fontWeight: 700, margin: 0, color: "var(--color-success)", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                        <CheckCircle2 size={14} /> Image Selected Ready
                      </p>
                      <p
                        style={{
                          fontSize: "0.72rem",
                          color: "var(--text-muted)",
                          margin: "0.15rem 0 0 0",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formData.image_url || "Uploaded from device"}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, image_url: "" });
                        setImagePreview(null);
                        if (fileInputRef.current) fileInputRef.current.value = "";
                      }}
                      className="btn btn-outline btn-sm"
                      style={{
                        fontSize: "0.72rem",
                        padding: "0.25rem 0.5rem",
                        color: "var(--color-danger)",
                        borderColor: "#fecaca",
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.35rem" }}>
                  Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Key features and technical specifications..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: "100%", padding: "0.6rem 0.85rem", borderRadius: "8px", border: "1.5px solid var(--border-color)" }}
                />
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <button
                  type="submit"
                  disabled={uploadingImage}
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                >
                  {uploadingImage
                    ? "Uploading image..."
                    : editingProduct
                    ? "Update Product Details"
                    : "Save & Publish Product"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
