// ── Admin Coupons Page ───────────────────────
import React, { useEffect, useState } from "react";
import API from "../../utils/api";

const EMPTY = { code: "", discountPercent: "", maxDiscount: "500", minOrder: "0", isActive: true };

const AdminCoupons = () => {
  const [coupons,  setCoupons]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [showModal,setShowModal]= useState(false);
  const [editing,  setEditing]  = useState(null);
  const [form,     setForm]     = useState(EMPTY);
  const [message,  setMessage]  = useState("");

  useEffect(() => { fetchCoupons(); }, []);

  const fetchCoupons = async () => {
    try { const { data } = await API.get("/admin/coupons"); setCoupons(data); }
    finally { setLoading(false); }
  };

  const openAdd  = () => { setEditing(null); setForm(EMPTY); setShowModal(true); };
  const openEdit = (c)  => { setEditing(c); setForm({ code: c.code, discountPercent: c.discountPercent, maxDiscount: c.maxDiscount, minOrder: c.minOrder, isActive: c.isActive }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing) await API.put(`/admin/coupons/${editing._id}`, form);
      else         await API.post("/admin/coupons", form);
      setShowModal(false); fetchCoupons();
      setMessage("✅ Coupon saved!"); setTimeout(() => setMessage(""), 3000);
    } catch (err) { setMessage("❌ " + (err.response?.data?.message || "Failed")); }
  };

  const handleDelete = async (id, code) => {
    if (!window.confirm(`Delete coupon "${code}"?`)) return;
    await API.delete(`/admin/coupons/${id}`);
    setCoupons(coupons.filter((c) => c._id !== id));
    setMessage("✅ Deleted"); setTimeout(() => setMessage(""), 3000);
  };

  const toggleActive = async (coupon) => {
    const { data } = await API.put(`/admin/coupons/${coupon._id}`, { ...coupon, isActive: !coupon.isActive });
    setCoupons(coupons.map((c) => (c._id === coupon._id ? data : c)));
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "'Syne', sans-serif" }}>🎟️ Coupons</h1>
          <p className="text-gray-500 text-sm mt-1">{coupons.length} coupon codes</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">+ Add Coupon</button>
      </div>

      {message && (
        <div className={`mb-4 p-3 rounded-xl text-sm font-medium ${message.startsWith("✅") ? "bg-green-50 text-green-700 border border-green-200" : "bg-red-50 text-red-700 border border-red-200"}`}>{message}</div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {loading ? <div className="p-10 text-center text-gray-500">Loading...</div> : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Code</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Discount</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Max Off</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Min Order</th>
                <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c._id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="px-4 py-3"><span className="font-mono font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded">{c.code}</span></td>
                  <td className="px-4 py-3 font-semibold">{c.discountPercent}% off</td>
                  <td className="px-4 py-3 text-gray-600">up to ₹{c.maxDiscount}</td>
                  <td className="px-4 py-3 text-gray-600">₹{c.minOrder}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(c)}
                      className={`badge cursor-pointer ${c.isActive ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {c.isActive ? "Active" : "Inactive"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(c)} className="text-blue-600 hover:text-blue-800 font-medium mr-4">Edit</button>
                    <button onClick={() => handleDelete(c._id, c.code)} className="text-red-500 hover:text-red-700 font-medium">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-lg font-bold" style={{ fontFamily: "'Syne', sans-serif" }}>{editing ? "Edit Coupon" : "Add Coupon"}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600 text-2xl font-bold">×</button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Coupon Code *</label>
                <input type="text" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="input uppercase font-mono" placeholder="SAVE10" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Discount % *</label>
                  <input type="number" value={form.discountPercent} onChange={(e) => setForm({ ...form, discountPercent: e.target.value })}
                    className="input" placeholder="10" min="1" max="100" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Max Discount (₹)</label>
                  <input type="number" value={form.maxDiscount} onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                    className="input" placeholder="500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Min Order Value (₹)</label>
                <input type="number" value={form.minOrder} onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
                  className="input" placeholder="0" />
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="w-4 h-4 accent-orange-500" />
                <span className="text-sm font-medium text-gray-700">Active</span>
              </label>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">{editing ? "Update" : "Add Coupon"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminCoupons;
