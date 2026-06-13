// ── Wishlist Page ────────────────────────────
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";

const Wishlist = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast,   setToast]   = useState(null);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try { const { data } = await API.get("/wishlist"); setItems(data); }
    finally { setLoading(false); }
  };

  const handleRemove = async (productId) => {
    try {
      await API.post(`/wishlist/${productId}`);
      setItems(items.filter((p) => p._id !== productId));
      setToast({ message: "Removed from wishlist" });
    } catch { setToast({ message: "Failed", type: "error" }); }
  };

  const handleMoveToCart = async (productId) => {
    try {
      await API.post("/cart", { productId });
      await API.post(`/wishlist/${productId}`); // remove from wishlist
      setItems(items.filter((p) => p._id !== productId));
      setToast({ message: "Moved to cart 🛒" });
    } catch { setToast({ message: "Failed", type: "error" }); }
  };

  const fmt = (p) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(p);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>
          ❤️ My Wishlist ({items.length})
        </h1>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 animate-pulse">
            {[1,2,3].map((i) => <div key={i} className="card h-64 bg-gray-200" />)}
          </div>
        ) : items.length === 0 ? (
          <div className="card p-16 text-center">
            <p className="text-6xl mb-4">🤍</p>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-500 mb-6">Save items you love to buy them later</p>
            <Link to="/" className="btn-primary inline-block">Start Shopping →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((product) => (
              <div key={product._id} className="card flex flex-col overflow-hidden">
                <Link to={`/product/${product._id}`}>
                  <img src={product.image} alt={product.name}
                    className="w-full h-44 object-cover hover:scale-105 transition-transform duration-300"
                    onError={(e) => { e.target.src = "https://via.placeholder.com/300x200"; }} />
                </Link>
                <div className="p-3 flex flex-col flex-1">
                  <p className="font-semibold text-gray-900 text-sm line-clamp-2 mb-1">{product.name}</p>
                  <p className="text-orange-500 font-bold mb-3">{fmt(product.price)}</p>
                  <div className="flex gap-2 mt-auto">
                    <button onClick={() => handleMoveToCart(product._id)}
                      className="btn-primary flex-1 text-xs py-1.5">🛒 Move to Cart</button>
                    <button onClick={() => handleRemove(product._id)}
                      className="text-red-400 hover:text-red-600 px-2 transition-colors" title="Remove">
                      🗑️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Wishlist;
