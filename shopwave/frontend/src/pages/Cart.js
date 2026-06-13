// ── Cart Page ────────────────────────────────
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";

const Cart = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchCart();
  }, []);

  // Fetch cart items
  const fetchCart = async () => {
    try {
      const { data } = await API.get("/cart");
      setCart(data);
    } catch {
      setToast({ message: "Failed to load cart", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  // Update item quantity
  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) return;
    try {
      const { data } = await API.put(`/cart/${productId}`, { quantity });
      setCart(data);
    } catch {
      setToast({ message: "Update failed", type: "error" });
    }
  };

  // Remove item from cart
  const removeItem = async (productId) => {
    try {
      const { data } = await API.delete(`/cart/${productId}`);
      setCart(data);
      setToast({ message: "Item removed" });
    } catch {
      setToast({ message: "Remove failed", type: "error" });
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);

  // Calculate totals
  const subtotal = cart.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );
  const deliveryCharge = subtotal > 499 ? 0 : 49;
  const total = subtotal + deliveryCharge;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-10">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card p-4 h-24 bg-gray-200" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar cartCount={cart.length} />

      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>
          🛒 Your Cart ({cart.length} items)
        </h1>

        {cart.length === 0 ? (
          /* Empty Cart State */
          <div className="card p-16 text-center">
            <p className="text-6xl mb-4">🛒</p>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-500 mb-6">Add items to your cart to continue shopping</p>
            <Link to="/" className="btn-primary inline-block">
              Continue Shopping →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-3">
              {cart.map((item) => (
                <div key={item._id} className="card p-4 flex gap-4">
                  {/* Product Image */}
                  <img
                    src={item.product?.image}
                    alt={item.product?.name}
                    className="w-24 h-24 object-cover rounded-xl bg-gray-100 shrink-0"
                    onError={(e) => { e.target.src = "https://via.placeholder.com/100"; }}
                  />

                  {/* Details */}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-sm">{item.product?.name}</h3>
                    <p className="text-orange-500 font-bold mt-1">
                      {formatPrice(item.product?.price)}
                    </p>

                    {/* Quantity Controls */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                        <button
                          onClick={() => updateQuantity(item.product._id, item.quantity - 1)}
                          className="px-2 py-1 bg-gray-50 hover:bg-gray-100 font-bold"
                        >
                          −
                        </button>
                        <span className="px-3 py-1 font-semibold text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.product._id, item.quantity + 1)}
                          className="px-2 py-1 bg-gray-50 hover:bg-gray-100 font-bold"
                        >
                          +
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.product._id)}
                        className="text-red-500 hover:text-red-700 text-sm font-medium"
                      >
                        🗑️ Remove
                      </button>
                    </div>
                  </div>

                  {/* Item Total */}
                  <div className="text-right shrink-0">
                    <p className="font-bold text-gray-900 text-sm">
                      {formatPrice((item.product?.price || 0) * item.quantity)}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="card p-6 h-fit sticky top-24">
              <h2 className="text-lg font-bold text-gray-900 mb-4 pb-3 border-b">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal ({cart.length} items)</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Delivery Charge</span>
                  <span className={deliveryCharge === 0 ? "text-green-600 font-medium" : ""}>
                    {deliveryCharge === 0 ? "FREE" : formatPrice(deliveryCharge)}
                  </span>
                </div>
                {deliveryCharge === 0 && (
                  <p className="text-green-600 text-xs">✅ You get free delivery!</p>
                )}
                <div className="border-t pt-3 flex justify-between text-base font-bold">
                  <span>Total Amount</span>
                  <span className="text-orange-500">{formatPrice(total)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate("/checkout")}
                className="btn-primary w-full py-3 mt-6 text-base"
              >
                Proceed to Checkout →
              </button>

              <Link to="/" className="block text-center mt-3 text-orange-500 text-sm hover:underline">
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </div>

      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
      )}
    </div>
  );
};

export default Cart;
