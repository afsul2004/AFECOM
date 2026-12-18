import React from "react";
import { NavLink } from "react-router-dom";
import { Home, Compass, Heart, Package, ShoppingCart } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";

const MobileBottomNav = () => {
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  return (
    <nav className="mobile-bottom-nav" aria-label="Mobile Navigation">
      <NavLink
        to="/"
        end
        className={({ isActive }) => `mobile-nav-item ${isActive ? "active" : ""}`}
      >
        <div className="mobile-nav-icon-wrap">
          <Home size={20} />
        </div>
        <span>Home</span>
      </NavLink>

      <NavLink
        to="/products"
        className={({ isActive }) => `mobile-nav-item ${isActive ? "active" : ""}`}
      >
        <div className="mobile-nav-icon-wrap">
          <Compass size={20} />
        </div>
        <span>Explore</span>
      </NavLink>

      <NavLink
        to="/wishlist"
        className={({ isActive }) => `mobile-nav-item ${isActive ? "active" : ""}`}
      >
        <div className="mobile-nav-icon-wrap">
          <Heart size={20} />
          {wishlistCount > 0 && (
            <span className="mobile-nav-badge">{wishlistCount}</span>
          )}
        </div>
        <span>Wishlist</span>
      </NavLink>

      <NavLink
        to="/orders"
        className={({ isActive }) => `mobile-nav-item ${isActive ? "active" : ""}`}
      >
        <div className="mobile-nav-icon-wrap">
          <Package size={20} />
        </div>
        <span>Orders</span>
      </NavLink>

      <NavLink
        to="/cart"
        className={({ isActive }) => `mobile-nav-item ${isActive ? "active" : ""}`}
      >
        <div className="mobile-nav-icon-wrap">
          <ShoppingCart size={20} />
          {cartCount > 0 && (
            <span className="mobile-nav-badge">{cartCount}</span>
          )}
        </div>
        <span>Cart</span>
      </NavLink>
    </nav>
  );
};

export default MobileBottomNav;
