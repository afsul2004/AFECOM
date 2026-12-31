import React from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingCart, Star } from "lucide-react";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { handleProductImageError } from "../../utils/imageFallback";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();

  const isLiked = isInWishlist(product.id);
  const discount = product.discount_percent || Math.round(
    ((product.original_price - product.price) / product.original_price) * 100
  );

  return (
    <div className="product-card">
      {discount > 0 && (
        <span className="discount-chip">{discount}% OFF</span>
      )}

      <button
        className={`wishlist-btn-card ${isLiked ? "active" : ""}`}
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist(product);
        }}
        title={isLiked ? "Remove from wishlist" : "Add to wishlist"}
        aria-label="Wishlist"
      >
        <Heart size={16} fill={isLiked ? "currentColor" : "none"} />
      </button>

      <Link to={`/product/${product.id}`} className="product-image-container">
        <img src={product.image_url} alt={product.name} loading="lazy" onError={handleProductImageError} />
      </Link>

      <div className="product-card-body">
        <span className="product-brand">{product.brand}</span>
        
        <Link to={`/product/${product.id}`}>
          <h3 className="product-title" title={product.name}>
            {product.name}
          </h3>
        </Link>

        {product.rating && (
          <div className="product-rating">
            <Star size={12} fill="currentColor" />
            <span>{Number(product.rating).toFixed(1)}</span>
          </div>
        )}

        <div className="product-pricing">
          <span className="current-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
          </span>
          {product.original_price > product.price && (
            <span className="original-price">
              ₹{Number(product.original_price).toLocaleString("en-IN")}
            </span>
          )}
        </div>

        <button
          className="add-cart-btn-full"
          onClick={() => addToCart(product, 1)}
        >
          <ShoppingCart size={16} />
          <span>Add to Cart</span>
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
