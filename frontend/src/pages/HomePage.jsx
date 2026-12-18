import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Flame, Sparkles, Smartphone } from "lucide-react";
import ProductCard from "../components/common/ProductCard";
import LoadingSpinner from "../components/common/LoadingSpinner";
import api from "../api/client";
import { FALLBACK_PRODUCTS } from "../data/fallbackProducts";

const HomePage = () => {
  const [deals, setDeals] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [mobiles, setMobiles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [dealsRes, featuredRes, mobilesRes] = await Promise.all([
          api.get("/api/products/deals?limit=10"),
          api.get("/api/products?featured=true&limit=8"),
          api.get("/api/products?category=mobiles&limit=4"),
        ]);
        const d = (dealsRes.data && dealsRes.data.length > 0) ? dealsRes.data : FALLBACK_PRODUCTS.filter((p) => p.discount_percent >= 15);
        const f = (featuredRes.data && featuredRes.data.length > 0) ? featuredRes.data : FALLBACK_PRODUCTS.filter((p) => p.is_featured);
        const m = (mobilesRes.data && mobilesRes.data.length > 0) ? mobilesRes.data : FALLBACK_PRODUCTS.filter((p) => p.category_slug === "mobiles").slice(0, 4);

        setDeals(d);
        setFeatured(f);
        setMobiles(m);
      } catch (err) {
        console.error("Home data fetch error, using fallback catalog:", err);
        setDeals(FALLBACK_PRODUCTS.filter((p) => p.discount_percent >= 15));
        setFeatured(FALLBACK_PRODUCTS.filter((p) => p.is_featured));
        setMobiles(FALLBACK_PRODUCTS.filter((p) => p.category_slug === "mobiles").slice(0, 4));
      } finally {
        setLoading(false);
      }
    };
    loadHomeData();
  }, []);

  return (
    <div className="container" style={{ paddingBottom: "3rem" }}>
      {/* Hero Promotional Banner */}
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-tag">BIG SAVING DAYS ✦ 2026</span>
          <h1 className="hero-title">Experience Flagship Innovation.</h1>
          <p className="hero-subtitle">
            Get up to 40% OFF on iPhone 17 series, MacBook M5, and Sony Audio. Instant ₹1,000 extra off at checkout.
          </p>
          <div className="hero-actions">
            <Link to="/products" className="btn btn-secondary btn-lg" style={{ backgroundColor: "#ffffff", color: "#0f172a" }}>
              Explore Catalogue <ArrowRight size={18} />
            </Link>
            <Link to="/products?category=mobiles" className="btn btn-outline btn-lg" style={{ borderColor: "#ffffff", color: "#ffffff", backgroundColor: "transparent" }}>
              Shop Mobiles
            </Link>
          </div>
        </div>
      </section>

      {loading ? (
        <LoadingSpinner message="Fetching latest deals from database..." />
      ) : (
        <>
          {/* Deals of the Day */}
          <section style={{ margin: "3rem 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Flame size={24} color="#ef4444" />
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Deals of the Day</h2>
              </div>
              <Link to="/products" className="btn btn-outline btn-sm">
                View All <ArrowRight size={14} />
              </Link>
            </div>

            <div className="product-grid">
              {deals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>

          {/* Promotional In-Between Card */}
          <section
            style={{
              background: "linear-gradient(90deg, #0f172a 0%, #1e293b 100%)",
              color: "#ffffff",
              borderRadius: "16px",
              padding: "2.5rem 2rem",
              margin: "3.5rem 0",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1.5rem",
            }}
          >
            <div>
              <span style={{ color: "#38bdf8", fontWeight: 800, fontSize: "0.85rem", textTransform: "uppercase" }}>
                Special Checkout Perk
              </span>
              <h3 style={{ fontSize: "1.85rem", fontWeight: 800, marginTop: "0.35rem" }}>
                Flat ₹1,000 Off Applied At Checkout
              </h3>
              <p style={{ color: "#94a3b8", fontSize: "0.95rem" }}>
                No coupon code needed. Minimum cart value ₹2,000. Verified server-side.
              </p>
            </div>
            <Link to="/products" className="btn btn-primary btn-lg">
              Claim Discount Now <ArrowRight size={18} />
            </Link>
          </section>

          {/* Featured Collection */}
          <section style={{ margin: "3rem 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Sparkles size={22} color="#f59e0b" />
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Featured Flagships & Electronics</h2>
              </div>
              <Link to="/products?featured=true" className="btn btn-outline btn-sm">
                View All <ArrowRight size={14} />
              </Link>
            </div>

            <div className="product-grid">
              {featured.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>

          {/* Top Mobiles Showcase */}
          <section style={{ margin: "3rem 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Smartphone size={22} color="#2563eb" />
                <h2 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Next-Gen Smartphones</h2>
              </div>
              <Link to="/products?category=mobiles" className="btn btn-outline btn-sm">
                See All Mobiles <ArrowRight size={14} />
              </Link>
            </div>

            <div className="product-grid">
              {mobiles.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default HomePage;
