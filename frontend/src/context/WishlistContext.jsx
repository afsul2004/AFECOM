import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../api/client";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);

  // Load wishlist from backend when user logs in, or fallback to localStorage
  useEffect(() => {
    const fetchWishlist = async () => {
      if (user) {
        try {
          const res = await api.get("/api/wishlist");
          setWishlist(res.data);
        } catch (err) {
          console.error("Failed to load wishlist:", err);
        }
      } else {
        const saved = localStorage.getItem("guest_wishlist");
        if (saved) {
          try {
            setWishlist(JSON.parse(saved));
          } catch {
            setWishlist([]);
          }
        }
      }
    };
    fetchWishlist();
  }, [user]);

  const toggleWishlist = async (product) => {
    if (user) {
      try {
        const res = await api.post("/api/wishlist/toggle", { product_id: product.id });
        if (res.data.action === "added") {
          setWishlist((prev) => [...prev, product]);
        } else {
          setWishlist((prev) => prev.filter((item) => item.id !== product.id));
        }
      } catch (err) {
        console.error("Wishlist toggle error:", err);
      }
    } else {
      // Guest wishlist in localStorage
      setWishlist((prev) => {
        const exists = prev.some((item) => item.id === product.id);
        const updated = exists
          ? prev.filter((item) => item.id !== product.id)
          : [...prev, product];
        localStorage.setItem("guest_wishlist", JSON.stringify(updated));
        return updated;
      });
    }
  };

  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.id === productId);
  };

  const wishlistCount = wishlist.length;

  return (
    <WishlistContext.Provider
      value={{
        wishlist,
        toggleWishlist,
        isInWishlist,
        wishlistCount,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }
  return context;
};
