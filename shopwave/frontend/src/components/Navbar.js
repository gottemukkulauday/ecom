// ── Navbar (Updated) ─────────────────────────
// Now includes: Wishlist link, Profile link
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = ({ cartCount = 0, onSearch }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [menuOpen,   setMenuOpen]   = useState(false);

  const handleLogout = () => { logout(); navigate("/login"); };
  const handleSearch = (e) => { e.preventDefault(); if (onSearch) onSearch(searchTerm); };

  return (
    <header className="bg-gray-900 text-white sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
        {/* Logo */}
        <Link to="/" className="font-display text-2xl font-bold text-orange-400 shrink-0" style={{ fontFamily: "'Syne', sans-serif" }}>
          Shop<span className="text-white">Wave</span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex-1 flex max-w-2xl">
          <input type="text" placeholder="Search products, brands and more..."
            value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 text-gray-900 text-sm rounded-l-lg focus:outline-none" />
          <button type="submit" className="bg-orange-500 hover:bg-orange-600 px-4 py-2 rounded-r-lg transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </button>
        </form>

        {/* Right Icons */}
        <div className="flex items-center gap-4 shrink-0">
          {/* Wishlist */}
          <Link to="/wishlist" className="flex flex-col items-center text-xs hover:text-orange-400 transition-colors">
            <span className="text-xl">🤍</span>
            <span>Wishlist</span>
          </Link>

          {/* Cart */}
          <Link to="/cart" className="relative flex flex-col items-center text-xs hover:text-orange-400 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {cartCount}
              </span>
            )}
            <span>Cart</span>
          </Link>

          {/* User Menu */}
          {user ? (
            <div className="relative">
              <button onClick={() => setMenuOpen(!menuOpen)} className="flex flex-col items-center text-xs hover:text-orange-400 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                </svg>
                <span>{user.name.split(" ")[0]}</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 text-gray-800 py-1 z-50">
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-gray-50 font-medium">👤 My Profile</Link>
                  <Link to="/orders"  onClick={() => setMenuOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-gray-50 font-medium">📦 My Orders</Link>
                  <Link to="/wishlist" onClick={() => setMenuOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-gray-50 font-medium">❤️ Wishlist</Link>
                  {user.isAdmin && (
                    <Link to="/admin" onClick={() => setMenuOpen(false)} className="block px-4 py-2.5 text-sm hover:bg-orange-50 text-orange-600 font-medium">⚙️ Admin Panel</Link>
                  )}
                  <hr className="my-1" />
                  <button onClick={() => { setMenuOpen(false); handleLogout(); }} className="block w-full text-left px-4 py-2.5 text-sm hover:bg-red-50 text-red-600 font-medium">
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="flex flex-col items-center text-xs hover:text-orange-400 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>

      {/* Category bar */}
      <div className="bg-gray-800 text-sm">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex gap-6 overflow-x-auto">
          {["All","Smartphones","Laptops","Audio","Cameras","Gaming","Wearables","Footwear"].map((cat) => (
            <Link key={cat} to={`/?category=${cat}`} className="whitespace-nowrap text-gray-300 hover:text-orange-400 transition-colors text-xs font-medium">{cat}</Link>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
