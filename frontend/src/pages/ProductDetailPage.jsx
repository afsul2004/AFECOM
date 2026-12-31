import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ShoppingCart, Heart, Star, ShieldCheck, Truck, RefreshCw, CheckCircle2, ChevronRight, Zap } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import LoadingSpinner from "../components/common/LoadingSpinner";
import ProductCard from "../components/common/ProductCard";
import api from "../api/client";
import { FALLBACK_PRODUCTS } from "../data/fallbackProducts";
import { handleProductImageError } from "../utils/imageFallback";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchDetail = async () => {
      setLoading(true);
      setQuantity(1);
      try {
        const res = await api.get(`/api/products/${id}`);
        if (res.data) {
          if (!isMounted) return;
          setProduct(res.data);
          try {
            const relRes = await api.get(`/api/products?category=${res.data.category_slug}&limit=5`);
            const relData = (relRes.data && relRes.data.length > 0)
              ? relRes.data.filter((p) => p.id !== Number(id)).slice(0, 4)
              : FALLBACK_PRODUCTS.filter((p) => p.category_slug === res.data.category_slug && p.id !== Number(id)).slice(0, 4);
            if (isMounted) setRelated(relData);
          } catch {
            if (isMounted) {
              setRelated(
                FALLBACK_PRODUCTS.filter((p) => p.category_slug === res.data.category_slug && p.id !== Number(id)).slice(0, 4)
              );
            }
          }
          return;
        }
      } catch (err) {
        console.warn("Product detail remote fetch fallback:", err.message);
      }

      // Fallback from catalog when API fails or returns empty
      if (isMounted) {
        const found = FALLBACK_PRODUCTS.find((p) => p.id === Number(id));
        setProduct(found || null);
        setRelated(
          found
            ? FALLBACK_PRODUCTS.filter((p) => p.category_slug === found.category_slug && p.id !== Number(id)).slice(0, 4)
            : []
        );
        setLoading(false);
      }
    };
    const run = async () => {
      try {
        await fetchDetail();
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    run();
    window.scrollTo(0, 0);
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) return <LoadingSpinner message="Loading product specifications..." />;
  if (!product) {
    return (
      <div className="container" style={{ padding: "4rem 1.25rem", textAlign: "center" }}>
        <h2>Product not found</h2>
        <Link to="/products" className="btn btn-primary" style={{ marginTop: "1rem" }}>
          Back to Catalogue
        </Link>
      </div>
    );
  }

  const isLiked = isInWishlist(product.id);
  const discount = product.discount_percent || Math.round(
    ((product.original_price - product.price) / product.original_price) * 100
  );

  const handleBuyNow = () => {
    addToCart(product, quantity);
    navigate("/checkout");
  };

  return (
    <div className="container product-detail-page-container">
      {/* Breadcrumb */}
      <div className="product-breadcrumb">
        <Link to="/">Home</Link> <ChevronRight size={14} />
        <Link to={`/products?category=${product.category_slug}`}>
          {product.category_slug.replace("-", " ").toUpperCase()}
        </Link>{" "}
        <ChevronRight size={14} />
        <span className="product-breadcrumb-current">{product.name}</span>
      </div>

      {/* Main Product Showcase Box (Responsive Grid: 1fr on Mobile, 1fr 1fr on Laptop) */}
      <div className="product-detail-card">
        {/* Left: Product Image */}
        <div className="product-detail-image-box">
          {discount > 0 && <span className="discount-chip">{discount}% OFF</span>}
          <img
            src={product.image_url}
            alt={product.name}
            className="product-detail-main-img"
            onError={handleProductImageError}
          />
        </div>

        {/* Right: Info & Purchase Controls */}
        <div className="product-detail-info-box">
          <span className="product-detail-brand">
            {product.brand}
          </span>
          <h1 className="product-detail-title">
            {product.name}
          </h1>

          {/* Rating & Stock */}
          <div className="product-detail-meta-row">
            <div className="product-rating">
              <Star size={14} fill="currentColor" />
              <span>{Number(product.rating).toFixed(1)}</span>
            </div>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
              Verified Buyer Rating
            </span>
            <span className="meta-divider">|</span>
            {product.stock > 0 ? (
              <span style={{ color: "var(--color-success)", fontSize: "0.85rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.25rem" }}>
                <CheckCircle2 size={16} /> In Stock ({product.stock} available)
              </span>
            ) : (
              <span style={{ color: "var(--color-danger)", fontSize: "0.85rem", fontWeight: 700 }}>
                Out of Stock
              </span>
            )}
          </div>

          {/* Pricing Details */}
          <div className="product-detail-price-card">
            <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem", flexWrap: "wrap" }}>
              <span className="product-detail-price-main">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </span>
              {product.original_price > product.price && (
                <span className="product-detail-price-original">
                  ₹{Number(product.original_price).toLocaleString("en-IN")}
                </span>
              )}
              {discount > 0 && (
                <span className="badge badge-warning" style={{ fontSize: "0.8rem", fontWeight: 800 }}>
                  Save {discount}%
                </span>
              )}
            </div>
            {product.original_price > product.price && (
              <p style={{ fontSize: "0.85rem", color: "var(--color-success)", fontWeight: 700, marginTop: "0.25rem" }}>
                You save ₹{(product.original_price - product.price).toLocaleString("en-IN")} instantly!
              </p>
            )}
          </div>

          {/* Description */}
          <div style={{ marginBottom: "1.5rem" }}>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "0.5rem" }}>Overview</h4>
            <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
              {product.description || "Premium quality product backed by manufacturer warranty and verified authentic specifications."}
            </p>
          </div>

          {/* Desktop/Laptop Action Row */}
          <div className="product-detail-actions-desktop">
            {/* Quantity Picker */}
            <div className="product-qty-stepper">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                aria-label="Decrease quantity"
              >
                -
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>

            {/* Add to Cart */}
            <button
              className="btn btn-primary btn-lg"
              style={{ flex: 1.5 }}
              onClick={() => addToCart(product, quantity)}
              disabled={product.stock <= 0}
            >
              <ShoppingCart size={20} />
              <span>{product.stock > 0 ? "Add to Cart" : "Out of Stock"}</span>
            </button>

            {/* Buy Now */}
            <button
              className="btn btn-secondary btn-lg"
              style={{ flex: 1.2, backgroundColor: "#0f172a" }}
              onClick={handleBuyNow}
              disabled={product.stock <= 0}
            >
              <Zap size={18} color="#f59e0b" />
              <span>Buy Now</span>
            </button>

            {/* Wishlist Button */}
            <button
              className={`btn btn-outline btn-lg ${isLiked ? "active" : ""}`}
              onClick={() => toggleWishlist(product)}
              title={isLiked ? "In Wishlist" : "Save to Wishlist"}
              style={{ color: isLiked ? "var(--color-danger)" : "inherit" }}
              aria-label="Wishlist"
            >
              <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
            </button>
          </div>

          {/* Highlights */}
          <div className="product-detail-highlights">
            <span className="highlight-item">
              <Truck size={16} color="var(--color-primary)" /> Free Express Shipping
            </span>
            <span className="highlight-item">
              <ShieldCheck size={16} color="var(--color-success)" /> 1-Year Brand Warranty
            </span>
            <span className="highlight-item">
              <RefreshCw size={16} color="#f59e0b" /> 7 Days Replacement
            </span>
            <span className="highlight-item">
              <CheckCircle2 size={16} color="var(--color-primary)" /> Cash on Delivery Available
            </span>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="product-detail-related-section">
          <h2 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "1.25rem" }}>
            You May Also Like
          </h2>
          <div className="product-grid">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Quick Action Bar (Thumb-Accessible for Mobile Shoppers) */}
      <div className="mobile-product-sticky-bar">
        <div className="mobile-sticky-price-info">
          <span className="mobile-sticky-current-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </span>
          {discount > 0 && (
            <span className="mobile-sticky-discount-chip">{discount}% OFF</span>
          )}
        </div>

        <div className="mobile-sticky-actions">
          <button
            type="button"
            className={`mobile-sticky-wishlist-btn ${isLiked ? "active" : ""}`}
            onClick={() => toggleWishlist(product)}
            aria-label="Wishlist"
          >
            <Heart size={20} fill={isLiked ? "currentColor" : "none"} />
          </button>

          <button
            type="button"
            className="btn btn-primary mobile-sticky-cart-btn"
            onClick={() => addToCart(product, quantity)}
            disabled={product.stock <= 0}
          >
            <ShoppingCart size={18} />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
