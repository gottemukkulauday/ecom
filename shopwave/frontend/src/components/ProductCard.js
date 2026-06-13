// ── Product Card (Updated) ────────────────────
// Now shows: wishlist toggle, stock countdown badge
import React from "react";
import { Link } from "react-router-dom";

const StarRating = ({ rating }) => (
  <div className="flex items-center gap-1">
    <div className="flex">
      {[1,2,3,4,5].map((star) => (
        <svg key={star} className={`w-3.5 h-3.5 ${star <= Math.round(rating) ? "text-yellow-400" : "text-gray-300"}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
    <span className="text-xs text-gray-500">({rating})</span>
  </div>
);

// Stock countdown badge
const StockBadge = ({ stock }) => {
  if (stock <= 0)  return <span className="badge bg-red-100 text-red-600">Out of Stock</span>;
  if (stock <= 5)  return <span className="badge bg-red-100 text-red-600 animate-pulse">🔥 Only {stock} left!</span>;
  if (stock <= 10) return <span className="badge bg-orange-100 text-orange-600">⚠️ Only {stock} left</span>;
  return null;
};

const ProductCard = ({ product, onAddToCart, onToggleWishlist, isWishlisted }) => {
  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);

  return (
    <div className="card group flex flex-col overflow-hidden relative">
      {/* Wishlist Button */}
      <button
        onClick={(e) => { e.preventDefault(); onToggleWishlist && onToggleWishlist(product); }}
        className="absolute top-2 right-2 z-10 w-8 h-8 bg-white rounded-full shadow-md flex items-center justify-center hover:scale-110 transition-transform"
        title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
      >
        <span className={`text-base ${isWishlisted ? "text-red-500" : "text-gray-400"}`}>
          {isWishlisted ? "❤️" : "🤍"}
        </span>
      </button>

      {/* Image */}
      <Link to={`/product/${product._id}`} className="block overflow-hidden bg-gray-50">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => { e.target.src = "https://via.placeholder.com/400x300?text=No+Image"; }}
        />
      </Link>

      {/* Info */}
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-2 mb-2 flex-wrap">
          <span className="badge bg-orange-50 text-orange-600">{product.category}</span>
          <StockBadge stock={product.stock} />
        </div>

        <Link to={`/product/${product._id}`}>
          <h3 className="font-semibold text-gray-900 text-sm leading-snug mb-1 line-clamp-2 hover:text-orange-600 transition-colors">
            {product.name}
          </h3>
        </Link>

        <StarRating rating={product.rating} />

        <div className="mt-auto pt-3 flex items-center justify-between">
          <div>
            <p className="text-xl font-bold text-gray-900">{formatPrice(product.price)}</p>
            <p className="text-xs text-green-600 font-medium">Free Delivery</p>
          </div>
          <button
            onClick={() => onAddToCart && onAddToCart(product)}
            disabled={product.stock <= 0}
            className="btn-primary text-sm py-1.5 px-3 flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            {product.stock <= 0 ? "Sold Out" : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
