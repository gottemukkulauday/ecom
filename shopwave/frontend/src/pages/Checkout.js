// ── Checkout Page (Updated) ──────────────────
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const Checkout = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [cart,     setCart]     = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [placing,  setPlacing]  = useState(false);
  const [success,  setSuccess]  = useState(false);
  const [orderId,  setOrderId]  = useState(null);
  const [address,  setAddress]  = useState({ street: "", city: "", state: "", zip: "" });

  const [couponCode,    setCouponCode]    = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMsg,     setCouponMsg]     = useState(null);
  const [discount,      setDiscount]      = useState(0);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchCart();
  }, []);

  const fetchCart = async () => {
    try {
      const { data } = await API.get("/cart");
      if (data.length === 0) { navigate("/cart"); return; }
      setCart(data);
    } finally { setLoading(false); }
  };

  const fmt = (price) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
  const subtotal = cart.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0);
  const total    = Math.max(0, subtotal - discount);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponMsg(null);
    try {
      const { data } = await API.post("/coupons/apply", { code: couponCode, orderTotal: subtotal });
      setDiscount(data.discount);
      setCouponMsg({ text: data.message, ok: true });
    } catch (err) {
      setDiscount(0);
      setCouponMsg({ text: err.response?.data?.message || "Invalid coupon", ok: false });
    } finally { setCouponLoading(false); }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const products = cart.map((item) => ({
        product: item.product._id,
        name: item.product.name,
        image: item.product.image,
        price: item.product.price,
        quantity: item.quantity,
      }));
      const { data } = await API.post("/orders", { products, totalPrice: total, address, discount });
      setOrderId(data._id);
      setSuccess(true);
    } catch {
      alert("Order failed. Please try again.");
    } finally { setPlacing(false); }
  };

  // ── Download invoice via axios so JWT token is sent ──
  const handleDownloadInvoice = async () => {
    try {
      const response = await API.get(`/orders/${orderId}/invoice`, {
        responseType: "blob", // treat response as binary file
      });

      // Create a temporary download link and click it
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `invoice-${orderId.slice(-8).toUpperCase()}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      alert("Failed to download invoice. Please try again.");
    }
  };

  // Success screen
  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="card p-12 text-center max-w-md mx-4">
          <div className="text-7xl mb-6">🎉</div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3" style={{ fontFamily: "'Syne', sans-serif" }}>Order Placed!</h2>
          <p className="text-gray-600 mb-2">Thank you for shopping with ShopWave!</p>
          <p className="text-gray-500 text-sm mb-8">Expected delivery: 3–5 business days.</p>

          <div className="flex flex-col gap-3">
            {/* Download Invoice — uses axios to send JWT token */}
            <button
              onClick={handleDownloadInvoice}
              className="bg-gray-900 text-white font-semibold py-3 px-6 rounded-xl hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
            >
              📄 Download Invoice (PDF)
            </button>
            <button onClick={() => navigate("/orders")} className="btn-primary py-3">View My Orders</button>
            <button onClick={() => navigate("/")} className="btn-secondary py-3">Continue Shopping</button>
          </div>
        </div>
      </div>
    );
  }

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Address Form */}
          <div className="card p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">📍 Delivery Address</h2>
            <form onSubmit={handlePlaceOrder} id="checkout-form" className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Street Address</label>
                <input type="text" name="street" value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  className="input" placeholder="123 Main Street, Apt 4" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input type="text" value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    className="input" placeholder="Mumbai" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                  <input type="text" value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    className="input" placeholder="Maharashtra" required />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code</label>
                <input type="text" value={address.zip}
                  onChange={(e) => setAddress({ ...address, zip: e.target.value })}
                  className="input" placeholder="400001" required />
              </div>
            </form>

            {/* Payment Method */}
            <div className="mt-6">
              <h3 className="text-sm font-bold text-gray-700 mb-3">💳 Payment Method</h3>
              <div className="border-2 border-orange-400 rounded-xl p-3 flex items-center gap-3 bg-orange-50">
                <div className="w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-white" />
                </div>
                <span className="font-medium text-sm">Cash on Delivery</span>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="card p-6 h-fit">
            <h2 className="text-lg font-bold text-gray-900 mb-4">📦 Order Summary</h2>

            <div className="space-y-3 mb-4">
              {cart.map((item) => (
                <div key={item._id} className="flex gap-3 items-center">
                  <img src={item.product?.image} alt={item.product?.name}
                    className="w-12 h-12 object-cover rounded-lg bg-gray-100"
                    onError={(e) => { e.target.src = "https://via.placeholder.com/50"; }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{item.product?.name}</p>
                    <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
                  </div>
                  <p className="text-sm font-bold shrink-0">{fmt((item.product?.price || 0) * item.quantity)}</p>
                </div>
              ))}
            </div>

            {/* Coupon Code */}
            <div className="border-t pt-4 mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">🎟️ Coupon Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => { setCouponCode(e.target.value.toUpperCase()); setCouponMsg(null); if (!e.target.value) setDiscount(0); }}
                  className="input flex-1 uppercase"
                  placeholder="SAVE10"
                />
                <button onClick={handleApplyCoupon} disabled={couponLoading || !couponCode}
                  className="btn-secondary px-4 disabled:opacity-50 whitespace-nowrap">
                  {couponLoading ? "..." : "Apply"}
                </button>
              </div>
              {couponMsg && (
                <p className={`text-xs mt-1.5 font-medium ${couponMsg.ok ? "text-green-600" : "text-red-500"}`}>
                  {couponMsg.text}
                </p>
              )}
              <p className="text-xs text-gray-400 mt-1">Try: SAVE10 · FLAT20 · NEWUSER · MEGA30</p>
            </div>

            {/* Price Breakdown */}
            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span>{fmt(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-600 font-medium">
                  <span>🎉 Coupon Discount</span>
                  <span>- {fmt(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Delivery</span>
                <span className="text-green-600 font-medium">FREE</span>
              </div>
              <div className="flex justify-between font-bold text-base border-t pt-2 mt-2">
                <span>Total</span>
                <span className="text-orange-500">{fmt(total)}</span>
              </div>
            </div>

            <button type="submit" form="checkout-form" disabled={placing}
              className="btn-primary w-full py-3 mt-6 text-base disabled:opacity-60">
              {placing ? "Placing Order..." : "🎉 Place Order"}
            </button>
            <p className="text-xs text-gray-400 text-center mt-3">🔒 Safe & Secure Checkout</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;