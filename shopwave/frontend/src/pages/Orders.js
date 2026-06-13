// ── My Orders Page (Updated) ─────────────────
// Now has: PDF invoice download per order
import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import API from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

const statusColors = {
  Pending:    "bg-yellow-100 text-yellow-700",
  Processing: "bg-blue-100 text-blue-700",
  Shipped:    "bg-purple-100 text-purple-700",
  Delivered:  "bg-green-100 text-green-700",
  Cancelled:  "bg-red-100 text-red-700",
};

const Orders = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try { const { data } = await API.get("/orders/mine"); setOrders(data); }
    finally { setLoading(false); }
  };

  // ── Download invoice via axios so JWT token is sent ──
  const handleDownloadInvoice = async (orderId) => {
    try {
      const response = await API.get(`/orders/${orderId}/invoice`, {
        responseType: "blob", // receive PDF as binary
      });

      // Create a temporary link and trigger download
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

  const fmt = (price) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(price);
  const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>
          📦 My Orders
        </h1>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            {[1,2,3].map((i) => <div key={i} className="card h-32 bg-gray-200" />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="card p-16 text-center">
            <p className="text-6xl mb-4">📦</p>
            <h2 className="text-xl font-bold text-gray-800 mb-2">No orders yet</h2>
            <Link to="/" className="btn-primary inline-block mt-4">Start Shopping →</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order._id} className="card p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-4 flex-wrap gap-2">
                  <div>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Order ID</p>
                    <p className="font-mono text-sm text-gray-700">#{order._id.slice(-10).toUpperCase()}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    {/* Download Invoice — button instead of <a> to send JWT token */}
                    <button
                      onClick={() => handleDownloadInvoice(order._id)}
                      className="text-xs text-gray-500 hover:text-orange-500 font-medium flex items-center gap-1 transition-colors border border-gray-200 rounded-lg px-3 py-1.5 hover:border-orange-300"
                    >
                      📄 Invoice
                    </button>
                    <div className="text-right">
                      <p className="text-xs text-gray-500 mb-1">{fmtDate(order.createdAt)}</p>
                      <span className={`badge ${statusColors[order.status] || "bg-gray-100 text-gray-700"}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Products */}
                <div className="space-y-3 mb-4">
                  {order.products.map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-center">
                      <img src={item.image} alt={item.name}
                        className="w-14 h-14 object-cover rounded-xl bg-gray-100 shrink-0"
                        onError={(e) => { e.target.src = "https://via.placeholder.com/60"; }} />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 text-sm">{item.name}</p>
                        <p className="text-gray-500 text-xs">Qty: {item.quantity} × {fmt(item.price)}</p>
                      </div>
                      <p className="font-semibold text-sm">{fmt(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="border-t pt-3 flex justify-between items-center">
                  <p className="text-xs text-gray-500">📍 {order.address?.street}, {order.address?.city}</p>
                  <div className="text-right">
                    {order.discount > 0 && (
                      <p className="text-xs text-green-600 font-medium">Saved {fmt(order.discount)}</p>
                    )}
                    <p className="font-bold text-orange-500">{fmt(order.totalPrice)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;