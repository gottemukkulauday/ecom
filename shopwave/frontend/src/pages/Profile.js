// ── User Profile Page ────────────────────────
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import Toast from "../components/Toast";

const Profile = () => {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [form,    setForm]    = useState({ name: "", currentPassword: "", newPassword: "", confirmPassword: "" });
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [toast,   setToast]   = useState(null);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const { data } = await API.get("/profile");
      setForm((f) => ({ ...f, name: data.name }));
    } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword && form.newPassword !== form.confirmPassword) {
      setToast({ message: "New passwords do not match", type: "error" }); return;
    }
    setSaving(true);
    try {
      const payload = { name: form.name };
      if (form.currentPassword && form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword     = form.newPassword;
      }
      const { data } = await API.put("/profile", payload);
      // Update stored user name
      login({ ...user, name: data.name });
      setForm((f) => ({ ...f, currentPassword: "", newPassword: "", confirmPassword: "" }));
      setToast({ message: "Profile updated successfully ✅" });
    } catch (err) {
      setToast({ message: err.response?.data?.message || "Update failed", type: "error" });
    } finally { setSaving(false); }
  };

  if (loading) return <div className="min-h-screen bg-gray-50"><Navbar /></div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-xl mx-auto px-4 py-10">
        <h1 className="text-2xl font-bold text-gray-900 mb-6" style={{ fontFamily: "'Syne', sans-serif" }}>
          👤 My Profile
        </h1>

        <div className="card p-8">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-8 pb-6 border-b">
            <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center text-2xl font-bold text-white">
              {user.name[0].toUpperCase()}
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900">{user.name}</p>
              <p className="text-gray-500 text-sm">{user.email}</p>
              {user.isAdmin && <span className="badge bg-orange-100 text-orange-600 mt-1">Administrator</span>}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input" required />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={user.email} disabled className="input bg-gray-50 cursor-not-allowed text-gray-400" />
              <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
            </div>

            {/* Password Change */}
            <div className="border-t pt-5">
              <p className="text-sm font-semibold text-gray-700 mb-4">Change Password <span className="font-normal text-gray-400">(optional)</span></p>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                  <input type="password" value={form.currentPassword}
                    onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
                    className="input" placeholder="Enter current password" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                  <input type="password" value={form.newPassword}
                    onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
                    className="input" placeholder="Min. 6 characters" minLength={6} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                  <input type="password" value={form.confirmPassword}
                    onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                    className="input" placeholder="Repeat new password" />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving} className="btn-primary w-full py-3 text-base disabled:opacity-60">
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Profile;
