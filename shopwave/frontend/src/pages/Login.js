// ── Login Page ───────────────────────────────
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../utils/api";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Call login API
      const { data } = await API.post("/auth/login", form);
      login(data); // Save user to context + localStorage

      // Redirect based on role
      if (data.isAdmin) {
        navigate("/admin");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-gray-900 to-gray-800 items-center justify-center p-12">
        <div className="text-white text-center">
          <p className="text-6xl mb-6">🛒</p>
          <h1 className="text-5xl font-bold mb-4 text-orange-400" style={{ fontFamily: "'Syne', sans-serif" }}>
            ShopWave
          </h1>
          <p className="text-gray-400 text-lg max-w-sm">
            Your one-stop destination for everything you love. Best deals, fast delivery.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 text-sm">
            {["🚀 Fast Delivery", "🔒 Secure Checkout", "💯 Genuine Products", "↩️ Easy Returns"].map((f) => (
              <div key={f} className="bg-white/10 rounded-xl p-3">{f}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="card p-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Syne', sans-serif" }}>
                Welcome Back
              </h2>
              <p className="text-gray-500 mt-1 text-sm">Sign in to your account</p>
            </div>

            {/* Demo Credentials */}
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 mb-6 text-xs text-orange-800">
              <p className="font-semibold mb-1">🧪 Demo Accounts:</p>
              <p>Admin: admin@shopwave.com / admin123</p>
              <p>User: john@example.com / user123</p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input"
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input"
                  placeholder="••••••••"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full py-3 text-base disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In →"}
              </button>
            </form>

            <p className="text-center mt-6 text-sm text-gray-600">
              New to ShopWave?{" "}
              <Link to="/register" className="text-orange-500 hover:text-orange-600 font-semibold">
                Create account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
