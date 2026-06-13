// ── Admin Orders Page ────────────────────────
// View all orders and update their status
import React, { useEffect, useState } from "react";
import API from "../../utils/api";

const statusColors = {
  Pending:    "bg-yellow-100 text-yellow-700 border-yellow-200",
  Processing: "bg-blue-100 text-blue-700 border-blue-200",
  Shipped:    "bg-purple-100 text-purple-700 border-purple-200",
  Delivered:  "bg-green-100 text-green-700 border-green-200",
  Cancelled:  "bg-red-100 text-red-700 border-red-200",
};

const STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    try {
      const { data } = await API.get("/admin/orders");
      setOrders(data);
    } finally {
      setLoading(false);
    }
  };

  // Update order status
  const updateStatus = async (orderId, status) => {
    try {
      const { data } = await API.put(`/admin/orders/${orderId}`, { status });
      setOrders(orders.map((o) => (o._id === orderId ? data : o)));
      setMessage(`✅ Order status updated to "${status}"`);
      setTimeout(() => setMessage(""), 3000);
    } catch {
      setMessage("❌ Update failed");
    }
  };

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency", currency: "INR", maximumFractionDigits: 0,
    }).format(price);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric", month: "short", year: "numeric",
    });

  // Summary stats
  const totalRevenue = orders.reduce((s, o) => s + o.totalPrice, 0);
  const pendingOrders = orders.filter((o) => o.status === "Pending").length;
  const deliveredOrders = orders.filter((o) => o.status === "Delivered").length;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Syne', sans-serif" }}>
          🛒 Orders
        </h1>
        <p className="text-gray-500 text-sm mt-1">{orders.length} total orders</p>
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded-xl text-sm font-medium ${
          message.startsWith("✅")
            ? "bg-green-50 text-green-700 border border-green-200"
            : "bg-red-50 text-red-700 border border-red-200"
        }`}>
          {message}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Total Revenue", value: formatPrice(totalRevenue), icon: "💰" },
          { label: "Pending", value: pendingOrders, icon: "⏳" },
          { label: "Delivered", value: deliveredOrders, icon: "✅" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <p className="text-2xl mb-1">{stat.icon}</p>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-gray-500 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-gray-500">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-gray-500">No orders yet</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Order ID</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Customer</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Items</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Total</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Date</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="px-4 py-4">
                      <p className="font-mono text-xs text-gray-600">
                        #{order._id.slice(-8).toUpperCase()}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-900">{order.userName || "User"}</p>
                      <p className="text-xs text-gray-500">
                        {order.address?.city}, {order.address?.state}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-1">
                        {order.products.slice(0, 3).map((item, i) => (
                          <img
                            key={i}
                            src={item.image}
                            alt={item.name}
                            className="w-8 h-8 rounded-lg object-cover bg-gray-100 border border-gray-200"
                            onError={(e) => { e.target.src = "https://via.placeholder.com/32"; }}
                          />
                        ))}
                        {order.products.length > 3 && (
                          <span className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-xs text-gray-600 font-medium">
                            +{order.products.length - 3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-bold text-gray-900">
                      {formatPrice(order.totalPrice)}
                    </td>
                    <td className="px-4 py-4 text-gray-600 text-xs">
                      {formatDate(order.createdAt)}
                    </td>
                    <td className="px-4 py-4">
                      {/* Status Dropdown */}
                      <select
                        value={order.status}
                        onChange={(e) => updateStatus(order._id, e.target.value)}
                        className={`border rounded-lg px-2 py-1 text-xs font-medium cursor-pointer focus:outline-none focus:ring-1 focus:ring-orange-400 ${
                          statusColors[order.status] || "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
