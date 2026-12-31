import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Search,
  ShoppingCart,
  Heart,
  User as UserIcon,
  LogOut,
  Package,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  PhoneCall,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import api from "../../api/client";
import { handleProductImageError } from "../../utils/imageFallback";

const categoriesList = [
  { name: "All Products", slug: "" },
  { name: "Mobiles", slug: "mobiles" },
  { name: "Electronics & Laptops", slug: "electronics" },
  { name: "Audio & Cameras", slug: "audio-cameras" },
  { name: "Fashion & Apparel", slug: "fashion" },
  { name: "Watches", slug: "watches" },
  { name: "Bags & Sunglasses", slug: "bags-sunglasses" },
  { name: "TV & Appliances", slug: "tv-appliances" },
  { name: "Furniture", slug: "furniture" },
  { name: "Grocery", slug: "grocery" },
];

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [categories, setCategories] = useState(categoriesList);
  const dropdownRef = useRef(null);
  const searchRef = useRef(null);

  const searchParams = new URLSearchParams(location.search);
  const currentCategory = searchParams.get("category") || "";

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get("/api/categories");
        if (res.data && res.data.length > 0) {
          setCategories([{ name: "All Products", slug: "" }, ...res.data]);
        }
      } catch (err) {
        // Fallback gracefully to default list
      }
    };
    fetchCategories();
  }, []);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced search suggestions
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/api/products?search=${encodeURIComponent(searchQuery)}&limit=5`);
        setSuggestions(res.data);
        setShowSuggestions(true);
      } catch (err) {
        console.error("Search suggestions error:", err);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <>
      {/* Top Banner Bar (Streamlined on Mobile, Comprehensive on Laptop) */}
      <div className="navbar-top">
        <div className="container navbar-top-content">
          <div className="navbar-top-left">
            <span>
              🎉 <strong>Big Saving Days:</strong> Flat ₹1,000 OFF on orders over ₹2,000!
            </span>
          </div>
          <div className="navbar-top-right">
            <span className="navbar-helpline">
              <PhoneCall size={13} /> 24/7 Helpline: +91-8754355134
            </span>
            {isAdmin && (
              <Link to="/admin" className="navbar-admin-link">
                <ShieldCheck size={14} /> Admin Portal
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="header-main">
        <div className="container header-inner">
          {/* Logo */}
          <Link to="/" className="brand-logo" aria-label="AF ECOM Home">
            <Sparkles size={24} color="#f59e0b" className="brand-logo-sparkle" />
            <span>AF</span> ECOM
          </Link>

          {/* Search Form with Autocomplete */}
          <form className="search-form" onSubmit={handleSearchSubmit} ref={searchRef}>
            <div className="search-input-wrapper">
              <Search size={18} color="var(--text-muted)" className="search-icon" />
              <input
                type="text"
                placeholder="Search products, brands, smartphones, laptops..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
                aria-label="Search products"
              />
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="search-suggestions-dropdown">
                {suggestions.map((p) => (
                  <div
                    key={p.id}
                    className="suggestion-item"
                    onClick={() => {
                      setShowSuggestions(false);
                      setSearchQuery("");
                      navigate(`/product/${p.id}`);
                    }}
                  >
                    <img src={p.image_url} alt={p.name} onError={handleProductImageError} />
                    <div style={{ flex: 1 }}>
                      <p style={{ fontSize: "0.875rem", fontWeight: 600 }}>{p.name}</p>
                      <p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                        {p.brand} · ₹{Number(p.price).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>

          {/* Right Action Icons */}
          <div className="nav-actions">
            {/* User Dropdown */}
            <div style={{ position: "relative" }} ref={dropdownRef}>
              <button
                className="nav-btn user-nav-btn"
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                aria-label="Account menu"
              >
                <UserIcon size={19} />
                <span className="nav-btn-label">{user ? user.name.split(" ")[0] : "Sign In"}</span>
                <ChevronDown size={14} className="nav-btn-chevron" />
              </button>

              {userDropdownOpen && (
                <div className="user-dropdown-menu">
                  {user ? (
                    <>
                      <div className="user-dropdown-header">
                        <p style={{ fontSize: "0.875rem", fontWeight: 700 }}>{user.name}</p>
                        <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {user.email}
                        </p>
                      </div>

                      {isAdmin && (
                        <Link
                          to="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="user-dropdown-item admin-item"
                        >
                          <ShieldCheck size={16} /> Admin Dashboard
                        </Link>
                      )}

                      <Link
                        to="/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className="user-dropdown-item"
                      >
                        <Package size={16} /> My Orders
                      </Link>

                      <Link
                        to="/profile"
                        onClick={() => setUserDropdownOpen(false)}
                        className="user-dropdown-item"
                      >
                        <UserIcon size={16} /> Account Profile
                      </Link>

                      <button
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                        }}
                        className="user-dropdown-item signout-item"
                      >
                        <LogOut size={16} /> Sign Out
                      </button>
                    </>
                  ) : (
                    <div style={{ padding: "0.75rem 1rem" }}>
                      <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
                        Welcome to AF ECOM
                      </p>
                      <Link
                        to="/login"
                        className="btn btn-primary btn-sm"
                        style={{ width: "100%", marginBottom: "0.5rem" }}
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        style={{ fontSize: "0.8rem", color: "var(--color-primary)", display: "block", textAlign: "center", fontWeight: 600 }}
                        onClick={() => setUserDropdownOpen(false)}
                      >
                        New customer? Start here.
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Wishlist Link */}
            <Link to="/wishlist" className="nav-btn wishlist-nav-btn" title="Wishlist" aria-label="Wishlist">
              <div className="nav-icon-badge-wrap">
                <Heart size={19} />
                {wishlistCount > 0 && <span className="cart-badge-count">{wishlistCount}</span>}
              </div>
              <span className="nav-btn-label">Wishlist</span>
            </Link>

            {/* Cart Link */}
            <Link to="/cart" className="nav-btn btn-primary cart-nav-btn" title="Cart" aria-label="Shopping Cart">
              <div className="nav-icon-badge-wrap">
                <ShoppingCart size={19} />
                <span className="cart-badge-count-pill">{cartCount}</span>
              </div>
              <span className="nav-btn-label">Cart</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Category Sub-navigation (Swipeable on Mobile, Spacious on Laptop) */}
      <nav className="category-navbar" aria-label="Product Categories">
        <div className="container">
          <ul className="category-nav-list">
            {categories.map((cat) => {
              const isCatActive =
                (cat.slug === "" && location.pathname === "/products" && !currentCategory) ||
                (cat.slug !== "" && currentCategory === cat.slug);

              return (
                <li key={cat.slug}>
                  <Link
                    to={cat.slug ? `/products?category=${cat.slug}` : "/products"}
                    className={`category-nav-link ${isCatActive ? "active" : ""}`}
                  >
                    {cat.name}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
};

export default Navbar;
