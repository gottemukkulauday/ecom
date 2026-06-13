// ── Admin Layout (Updated) ───────────────────
import React from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user || !user.isAdmin) { navigate("/login"); return null; }

  const navItems = [
    { to: "/admin/products", icon: "📦", label: "Products" },
    { to: "/admin/orders",   icon: "🛒", label: "Orders"   },
    { to: "/admin/coupons",  icon: "🎟️", label: "Coupons"  },
    { to: "/admin/users",    icon: "👥", label: "Users"    },
  ];

  return (
    <div className="min-h-screen flex bg-gray-100">
      <aside className="w-64 bg-gray-900 text-white flex flex-col shadow-xl shrink-0">
        <div className="p-6 border-b border-gray-800">
          <p className="text-orange-400 font-bold text-xl" style={{ fontFamily: "'Syne', sans-serif" }}>ShopWave</p>
          <p className="text-gray-400 text-xs mt-0.5">Admin Dashboard</p>
        </div>

        <div className="p-4 mx-4 my-4 bg-gray-800 rounded-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-orange-500 rounded-full flex items-center justify-center font-bold text-sm">{user.name[0]}</div>
            <div>
              <p className="font-semibold text-sm">{user.name}</p>
              <p className="text-orange-400 text-xs">Administrator</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                  isActive ? "bg-orange-500 text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white"
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>{item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 space-y-2 border-t border-gray-800">
          <button onClick={() => navigate("/")} className="w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors">🏬 View Store</button>
          <button onClick={() => { logout(); navigate("/login"); }} className="w-full text-left flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-900/30 transition-colors">🚪 Logout</button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto"><Outlet /></main>
    </div>
  );
};

export default AdminLayout;
