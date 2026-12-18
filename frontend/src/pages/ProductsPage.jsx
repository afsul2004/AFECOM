import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal, RefreshCw, X, Check, ArrowUpDown } from "lucide-react";
import ProductCard from "../components/common/ProductCard";
import LoadingSpinner from "../components/common/LoadingSpinner";
import api from "../api/client";
import { FALLBACK_PRODUCTS } from "../data/fallbackProducts";

const categories = [
  { label: "All Categories", value: "" },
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

const brands = ["All Brands", "Apple", "Samsung", "Sony", "Dell", "ASUS", "OnePlus", "WROGN", "U.S. Polo Assn.", "Bose", "LG"];

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category") || "";
  const featuredParam = searchParams.get("featured") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [maxPrice, setMaxPrice] = useState(250000);
  const [sortBy, setSortBy] = useState("newest");
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  useEffect(() => {
    const fetchFiltered = async () => {
      setLoading(true);
      try {
        let url = `/api/products?limit=50&offset=0&sort_by=${sortBy}&max_price=${maxPrice}`;
        if (selectedCategory) url += `&category=${selectedCategory}`;
        if (selectedBrand && selectedBrand !== "All Brands") url += `&brand=${encodeURIComponent(selectedBrand)}`;
        if (featuredParam) url += `&featured=true`;

        const res = await api.get(url);
        if (res.data && res.data.length > 0) {
          setProducts(res.data);
        } else {
          // If backend returns empty array (e.g. fresh unseeded database), fallback to standard catalog
          let list = [...FALLBACK_PRODUCTS];
          if (selectedCategory) list = list.filter((p) => p.category_slug === selectedCategory);
          if (selectedBrand && selectedBrand !== "All Brands") list = list.filter((p) => p.brand.toLowerCase() === selectedBrand.toLowerCase());
          if (featuredParam) list = list.filter((p) => p.is_featured);
          list = list.filter((p) => p.price <= maxPrice);

          if (sortBy === "price_asc") list.sort((a, b) => a.price - b.price);
          else if (sortBy === "price_desc") list.sort((a, b) => b.price - a.price);
          else if (sortBy === "rating_desc") list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          else list.sort((a, b) => b.id - a.id);

          setProducts(list);
        }
      } catch (err) {
        console.error("Products query error, using local catalog:", err);
        let list = [...FALLBACK_PRODUCTS];
        if (selectedCategory) list = list.filter((p) => p.category_slug === selectedCategory);
        if (selectedBrand && selectedBrand !== "All Brands") list = list.filter((p) => p.brand.toLowerCase() === selectedBrand.toLowerCase());
        if (featuredParam) list = list.filter((p) => p.is_featured);
        list = list.filter((p) => p.price <= maxPrice);

        if (sortBy === "price_asc") list.sort((a, b) => a.price - b.price);
        else if (sortBy === "price_desc") list.sort((a, b) => b.price - a.price);
        else if (sortBy === "rating_desc") list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
        else list.sort((a, b) => b.id - a.id);

        setProducts(list);
      } finally {
        setLoading(false);
      }
    };
    fetchFiltered();
  }, [selectedCategory, selectedBrand, maxPrice, sortBy, featuredParam]);

  const activeFilterCount =
    (selectedCategory ? 1 : 0) +
    (selectedBrand && selectedBrand !== "All Brands" ? 1 : 0) +
    (maxPrice < 250000 ? 1 : 0);

  const resetFilters = () => {
    setSelectedCategory("");
    setSelectedBrand("");
    setMaxPrice(250000);
    setSortBy("newest");
    setSearchParams({});
    setMobileFilterOpen(false);
  };

  const handleCategorySelect = (val) => {
    setSelectedCategory(val);
    if (val) {
      setSearchParams({ category: val });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="container products-page-container">
      {/* Page Header with Heading & Laptop Controls */}
      <div className="products-header">
        <div>
          <h1 className="products-main-title">Explore Products</h1>
          <p className="products-count-subtitle">
            Showing {products.length} genuine products with verified warranty
          </p>
        </div>

        {/* Sort Selector for Desktop/Laptop */}
        <div className="products-desktop-sort">
          <span style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--text-muted)" }}>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select-input"
            aria-label="Sort products by"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Highest Rated</option>
          </select>
        </div>
      </div>

      {/* Mobile Sticky / Floating Filter & Sort Bar */}
      <div className="mobile-filter-bar">
        <button
          className={`mobile-filter-trigger-btn ${activeFilterCount > 0 ? "has-filters" : ""}`}
          onClick={() => setMobileFilterOpen(true)}
          aria-label="Open filter options"
        >
          <SlidersHorizontal size={16} />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="active-filter-badge">{activeFilterCount}</span>
          )}
        </button>

        <div className="mobile-sort-wrapper">
          <ArrowUpDown size={15} color="var(--text-muted)" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="mobile-sort-select"
            aria-label="Sort products"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Top Rated</option>
          </select>
        </div>
      </div>

      {/* Quick Category Chips for Mobile */}
      <div className="mobile-quick-categories">
        {categories.slice(0, 7).map((c) => (
          <button
            key={c.value}
            onClick={() => handleCategorySelect(c.value)}
            className={`quick-category-pill ${selectedCategory === c.value ? "active" : ""}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Main Responsive Grid Layout */}
      <div className="products-layout-grid">
        {/* Desktop Sidebar Filter Panel */}
        <aside className="products-sidebar-desktop">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
            <span style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontWeight: 700 }}>
              <SlidersHorizontal size={18} /> Filters
            </span>
            {activeFilterCount > 0 && (
              <button
                onClick={resetFilters}
                style={{ fontSize: "0.8rem", color: "var(--color-primary)", fontWeight: 600, display: "flex", alignItems: "center", gap: "0.25rem" }}
              >
                <RefreshCw size={12} /> Reset ({activeFilterCount})
              </button>
            )}
          </div>

          {/* Categories */}
          <div style={{ marginBottom: "1.5rem" }}>
            <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "0.75rem" }}>Category</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {categories.map((c) => (
                <label
                  key={c.value}
                  style={{
                    fontSize: "0.85rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    cursor: "pointer",
                    color: selectedCategory === c.value ? "var(--color-primary)" : "var(--text-main)",
                    fontWeight: selectedCategory === c.value ? 700 : 500,
                  }}
                >
                  <input
                    type="radio"
                    name="desktop-category"
                    checked={selectedCategory === c.value}
                    onChange={() => handleCategorySelect(c.value)}
                  />
                  {c.label}
                </label>
              ))}
            </div>
          </div>

          {/* Brand Filter */}
          <div style={{ marginBottom: "1.5rem" }}>
            <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: "0.75rem" }}>Brand</h4>
            <select
              value={selectedBrand}
              onChange={(e) => setSelectedBrand(e.target.value)}
              style={{
                width: "100%",
                padding: "0.5rem",
                borderRadius: "8px",
                border: "1px solid var(--border-color)",
                fontSize: "0.85rem",
              }}
            >
              {brands.map((b) => (
                <option key={b} value={b === "All Brands" ? "" : b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
              <h4 style={{ fontSize: "0.9rem", fontWeight: 700 }}>Max Price</h4>
              <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--color-primary)" }}>
                ₹{Number(maxPrice).toLocaleString("en-IN")}
              </span>
            </div>
            <input
              type="range"
              min="500"
              max="250000"
              step="1000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--color-primary)" }}
            />
          </div>
        </aside>

        {/* Product Grid Area */}
        <div className="products-grid-wrapper">
          {loading ? (
            <LoadingSpinner message="Filtering products..." />
          ) : products.length === 0 ? (
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid var(--border-color)",
                borderRadius: "14px",
                padding: "4rem 2rem",
                textAlign: "center",
              }}
            >
              <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>No products match your criteria</h3>
              <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
                Try adjusting your filters or search keywords.
              </p>
              <button onClick={resetFilters} className="btn btn-primary">
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Modal Bottom Sheet */}
      {mobileFilterOpen && (
        <div className="mobile-filter-modal-overlay" onClick={() => setMobileFilterOpen(false)}>
          <div className="mobile-filter-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-filter-modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <SlidersHorizontal size={18} />
                <h3 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0 }}>Filter Products</h3>
              </div>
              <button
                className="mobile-filter-modal-close"
                onClick={() => setMobileFilterOpen(false)}
                aria-label="Close filters"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mobile-filter-modal-body">
              {/* Category */}
              <div style={{ marginBottom: "1.5rem" }}>
                <h4 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "0.75rem" }}>Category</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {categories.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => handleCategorySelect(c.value)}
                      className={`filter-chip-btn ${selectedCategory === c.value ? "active" : ""}`}
                    >
                      {selectedCategory === c.value && <Check size={14} />}
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Brand */}
              <div style={{ marginBottom: "1.5rem" }}>
                <h4 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "0.75rem" }}>Brand</h4>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {brands.map((b) => {
                    const isBrandActive = (selectedBrand === "" && b === "All Brands") || selectedBrand === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setSelectedBrand(b === "All Brands" ? "" : b)}
                        className={`filter-chip-btn ${isBrandActive ? "active" : ""}`}
                      >
                        {isBrandActive && <Check size={14} />}
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Range */}
              <div style={{ marginBottom: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: 700 }}>Max Price</h4>
                  <span style={{ fontSize: "0.95rem", fontWeight: 800, color: "var(--color-primary)" }}>
                    ₹{Number(maxPrice).toLocaleString("en-IN")}
                  </span>
                </div>
                <input
                  type="range"
                  min="500"
                  max="250000"
                  step="1000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  style={{ width: "100%", height: "6px", accentColor: "var(--color-primary)" }}
                />
              </div>
            </div>

            <div className="mobile-filter-modal-footer">
              <button
                type="button"
                onClick={resetFilters}
                className="btn btn-outline"
                style={{ flex: 1 }}
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="btn btn-primary"
                style={{ flex: 1.5 }}
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
