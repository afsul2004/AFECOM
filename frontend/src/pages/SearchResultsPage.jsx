import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Search } from "lucide-react";
import ProductCard from "../components/common/ProductCard";
import LoadingSpinner from "../components/common/LoadingSpinner";
import api from "../api/client";
import { FALLBACK_PRODUCTS } from "../data/fallbackProducts";

const SearchResultsPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchResults = async () => {
      if (!query.trim()) {
        setProducts([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const res = await api.get(`/api/products?search=${encodeURIComponent(query)}`);
        if (res.data && res.data.length > 0) {
          if (isMounted) setProducts(res.data);
          return;
        }
      } catch (err) {
        console.error("Search remote error:", err);
      }

      // Local search fallback across catalog when API fails or returns empty
      if (isMounted) {
        const q = query.toLowerCase().trim();
        const matches = FALLBACK_PRODUCTS.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.category_slug.toLowerCase().includes(q) ||
            (p.description && p.description.toLowerCase().includes(q))
        );
        setProducts(matches);
      }
    };
    const run = async () => {
      try {
        await fetchResults();
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    run();
    return () => {
      isMounted = false;
    };
  }, [query]);

  return (
    <div className="container" style={{ padding: "2rem 1.25rem 4rem 1.25rem" }}>
      <div style={{ marginBottom: "2rem" }}>
        <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>
          Search Results for "{query}"
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.875rem" }}>
          Found {products.length} matching products
        </p>
      </div>

      {loading ? (
        <LoadingSpinner message={`Searching database for "${query}"...`} />
      ) : products.length === 0 ? (
        <div
          style={{
            backgroundColor: "#ffffff",
            border: "1px solid var(--border-color)",
            borderRadius: "16px",
            padding: "4rem 2rem",
            textAlign: "center",
          }}
        >
          <Search size={48} color="var(--text-light)" style={{ marginBottom: "1rem" }} />
          <h3 style={{ fontSize: "1.25rem", fontWeight: 700, marginBottom: "0.5rem" }}>
            No products found matching "{query}"
          </h3>
          <p style={{ color: "var(--text-muted)", marginBottom: "1.5rem" }}>
            Please check your spelling or search for common brands like Apple, Samsung, or Sony.
          </p>
          <Link to="/products" className="btn btn-primary">
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="product-grid">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export default SearchResultsPage;
