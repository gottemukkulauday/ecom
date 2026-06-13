// ── Product Detail Page (Updated) ────────────
// Now includes: reviews, wishlist, stock countdown

import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import API from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";

const StarRating = ({ rating }) => (
  <div className="flex">
    {[1,2,3,4,5].map((s) => (
      <svg key={s} className={`w-4 h-4 ${s <= rating ? "text-yellow-400" : "text-gray-300"}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/>
      </svg>
    ))}
  </div>
);

const ProductDetail = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [product,     setProduct]     = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [quantity,    setQuantity]    = useState(1);
  const [isWishlisted,setIsWishlisted]= useState(false);
  const [toast,       setToast]       = useState(null);
  const [reviewForm,  setReviewForm]  = useState({ rating: 5, comment: "" });
  const [submitting,  setSubmitting]  = useState(false);

  const fmt = (price) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);

  useEffect(() => {
    fetchProduct();
    if (user) fetchWishlistStatus();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const { data } = await API.get(`/products/${id}`);
      setProduct(data);
    } catch { navigate("/"); }
    finally { setLoading(false); }
  };

  const fetchWishlistStatus = async () => {
    try {
      const { data } = await API.get("/wishlist");
      setIsWishlisted(data.some((p) => p._id === id));
    } catch {}
  };

  const handleAddToCart = async () => {
    if (!user) { navigate("/login"); return; }
    try {
      await API.post("/cart", { productId: product._id, quantity });
      setToast({ message: "Added to cart! 🛒" });
    } catch { setToast({ message: "Failed to add", type: "error" }); }
  };

  const handleToggleWishlist = async () => {
    if (!user) { navigate("/login"); return; }
    try {
      const { data } = await API.post(`/wishlist/${product._id}`);
      setIsWishlisted(data.added);
      setToast({ message: data.added ? "Added to Wishlist ❤️" : "Removed from Wishlist" });
    } catch { setToast({ message: "Failed", type: "error" }); }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) { navigate("/login"); return; }
    setSubmitting(true);
    try {
      await API.post(`/products/${id}/review`, reviewForm);
      setToast({ message: "Review submitted! ⭐" });
      setReviewForm({ rating: 5, comment: "" });
      fetchProduct(); // refresh to show new review
    } catch (err) {
      setToast({ message: err.response?.data?.message || "Failed", type: "error" });
    } finally { setSubmitting(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div className="bg-gray-200 rounded-2xl h-96" />
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4" />
              <div className="h-6 bg-gray-200 rounded w-1/2" />
              <div className="h-12 bg-gray-200 rounded w-1/3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Stock status helper
  const stockStatus = () => {
    if (product.stock <= 0)  return { text: "❌ Out of Stock", cls: "text-red-600" };
    if (product.stock <= 5)  return { text: `🔥 Only ${product.stock} left! Hurry!`, cls: "text-red-600 font-bold animate-pulse" };
    if (product.stock <= 10) return { text: `⚠️ Only ${product.stock} units remaining`, cls: "text-orange-600 font-semibold" };
    return { text: `✅ In Stock (${product.stock} units)`, cls: "text-green-600" };
  };
  const stock = stockStatus();

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="text-sm text-gray-500 mb-6 flex gap-2">
          <Link to="/" className="hover:text-orange-500">Home</Link>
          <span>/</span>
          <span className="text-gray-800">{product.name}</span>
        </nav>

        <div className="card p-6 md:p-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {/* Image */}
            <div className="bg-gray-50 rounded-2xl overflow-hidden relative">
              <img src={product.image} alt={product.name} className="w-full h-96 object-cover"
                onError={(e) => { e.target.src = "https://via.placeholder.com/600x400?text=No+Image"; }} />
              {/* Wishlist on image */}
              <button onClick={handleToggleWishlist}
                className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:scale-110 transition-transform text-xl">
                {isWishlisted ? "❤️" : "🤍"}
              </button>
            </div>

            {/* Details */}
            <div>
              <span className="badge bg-orange-50 text-orange-600 mb-3">{product.category}</span>
              <h1 className="text-2xl font-bold text-gray-900 mb-3" style={{ fontFamily: "'Syne', sans-serif" }}>
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <span className="bg-green-500 text-white text-sm font-bold px-2 py-0.5 rounded flex items-center gap-1">
                  ★ {product.rating.toFixed(1)}
                </span>
                <span className="text-gray-500 text-sm">{product.numReviews} ratings</span>
              </div>

              {/* Price */}
              <div className="border-t border-b border-gray-100 py-4 mb-4">
                <p className="text-3xl font-bold text-gray-900">{fmt(product.price)}</p>
                <p className="text-green-600 text-sm font-medium mt-1">✔ Inclusive of all taxes</p>
                <p className="text-green-600 text-sm">🚚 FREE Delivery</p>
              </div>

              {/* Stock Countdown */}
              <p className={`text-sm mb-4 ${stock.cls}`}>{stock.text}</p>

              <p className="text-gray-600 text-sm leading-relaxed mb-6">{product.description}</p>

              {/* Quantity */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-medium text-gray-700">Quantity:</span>
                <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                  <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3 py-2 bg-gray-50 hover:bg-gray-100 font-bold text-lg">−</button>
                  <span className="px-4 py-2 font-semibold">{quantity}</span>
                  <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="px-3 py-2 bg-gray-50 hover:bg-gray-100 font-bold text-lg">+</button>
                </div>
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button onClick={handleAddToCart} disabled={product.stock <= 0}
                  className="btn-primary flex-1 py-3 text-base disabled:opacity-50">🛒 Add to Cart</button>
                <button onClick={() => { handleAddToCart(); setTimeout(() => navigate("/cart"), 500); }}
                  disabled={product.stock <= 0}
                  className="flex-1 py-3 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-lg transition-colors text-base disabled:opacity-50">⚡ Buy Now</button>
              </div>
            </div>
          </div>
        </div>

        {/* ── Reviews Section ── */}
        <div className="mt-8 card p-6 md:p-8">
          <h2 className="text-xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>
            ⭐ Customer Reviews ({product.numReviews})
          </h2>

          {/* Write a Review */}
          <div className="bg-orange-50 rounded-2xl p-5 mb-8">
            <h3 className="font-semibold text-gray-800 mb-4">Write a Review</h3>
            {!user ? (
              <p className="text-gray-500 text-sm">
                <Link to="/login" className="text-orange-500 font-semibold">Sign in</Link> to write a review
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                {/* Star picker */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your Rating</label>
                  <div className="flex gap-1">
                    {[1,2,3,4,5].map((s) => (
                      <button key={s} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: s })}
                        className={`text-2xl transition-transform hover:scale-110 ${s <= reviewForm.rating ? "text-yellow-400" : "text-gray-300"}`}>
                        ★
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your Review</label>
                  <textarea
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="input h-24 resize-none"
                    placeholder="Share your experience with this product..."
                    required
                  />
                </div>
                <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-60">
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            )}
          </div>

          {/* Review List */}
          {product.reviews.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No reviews yet. Be the first to review!</p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((review) => (
                <div key={review._id} className="border border-gray-100 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center font-bold text-orange-600 text-sm">
                        {review.userName[0].toUpperCase()}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{review.userName}</p>
                        <StarRating rating={review.rating} />
                      </div>
                    </div>
                    <p className="text-xs text-gray-400">{new Date(review.createdAt).toLocaleDateString("en-IN")}</p>
                  </div>
                  <p className="text-gray-600 text-sm mt-2">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default ProductDetail;
