// ── Home Page (Updated) ──────────────────────
// Features: category filter, sort, pagination, wishlist, stock countdown

import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import ProductCard from "../components/ProductCard";
import Toast from "../components/Toast";
import API from "../utils/api";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = ["All","Smartphones","Laptops","Audio","Cameras","Gaming","Wearables","Footwear","Electronics"];
const SORT_OPTIONS = [
  { label: "Newest",       value: "" },
  { label: "Price: Low→High", value: "price_asc" },
  { label: "Price: High→Low", value: "price_desc" },
  { label: "Top Rated",    value: "rating" },
];

const Home = () => {
  const { user } = useAuth();
  const navigate  = useNavigate();

  const [products,    setProducts]    = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [cartCount,   setCartCount]   = useState(0);
  const [wishlist,    setWishlist]    = useState([]);
  const [toast,       setToast]       = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [category,    setCategory]    = useState("All");
  const [sort,        setSort]        = useState("");
  const [page,        setPage]        = useState(1);
  const [totalPages,  setTotalPages]  = useState(1);
  const [total,       setTotal]       = useState(0);

  // Fetch products whenever filters change
  const fetchProducts = useCallback(async (opts = {}) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (opts.search   ?? searchQuery) params.set("search",   opts.search   ?? searchQuery);
      if (opts.category ?? category)    params.set("category", opts.category ?? category);
      if (opts.sort     ?? sort)        params.set("sort",     opts.sort     ?? sort);
      params.set("page",  opts.page ?? page);
      params.set("limit", 8);

      const { data } = await API.get(`/products?${params}`);
      setProducts(data.products);
      setTotalPages(data.totalPages);
      setTotal(data.total);
    } catch {
      showToast("Failed to load products", "error");
    } finally {
      setLoading(false);
    }
  }, [searchQuery, category, sort, page]);

  useEffect(() => { fetchProducts(); }, [category, sort, page]);

  useEffect(() => {
    if (user) {
      fetchCartCount();
      fetchWishlist();
    }
  }, [user]);

  const fetchCartCount = async () => {
    try { const { data } = await API.get("/cart"); setCartCount(data.length); } catch {}
  };

  const fetchWishlist = async () => {
    try {
      const { data } = await API.get("/wishlist");
      setWishlist(data.map((p) => p._id));
    } catch {}
  };

  // Add to cart
  const handleAddToCart = async (product) => {
    if (!user) { navigate("/login"); return; }
    try {
      await API.post("/cart", { productId: product._id });
      setCartCount((prev) => prev + 1);
      showToast(`${product.name} added to cart! 🛒`);
    } catch {
      showToast("Failed to add to cart", "error");
    }
  };

  // Toggle wishlist
  const handleToggleWishlist = async (product) => {
    if (!user) { navigate("/login"); return; }
    try {
      const { data } = await API.post(`/wishlist/${product._id}`);
      setWishlist(data.wishlist.map((p) => p._id));
      showToast(data.added ? `Added to Wishlist ❤️` : `Removed from Wishlist`);
    } catch {
      showToast("Wishlist update failed", "error");
    }
  };

  const showToast = (message, type = "success") => setToast({ message, type });

  const handleSearch = (query) => {
    setSearchQuery(query);
    setPage(1);
    fetchProducts({ search: query, page: 1 });
  };

  const handleCategory = (cat) => {
    setCategory(cat);
    setPage(1);
  };

  const handleSort = (val) => {
    setSort(val);
    setPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar cartCount={cartCount} onSearch={handleSearch} />

      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-12 flex items-center justify-between">
          <div>
            <p className="text-orange-400 font-semibold mb-2 tracking-wider text-sm uppercase">🔥 Limited Time Deals</p>
            <h1 className="text-4xl font-bold mb-3" style={{ fontFamily: "'Syne', sans-serif" }}>
              Up to 70% Off <br /><span className="text-orange-400">Top Brands</span>
            </h1>
            <p className="text-gray-400 mb-6">Free delivery on orders above ₹499</p>
            <button className="btn-primary px-6 py-3 text-base">Shop Now →</button>
          </div>
          <div className="hidden md:flex gap-4">
            {["📱","💻","🎧","👟"].map((e, i) => (
              <div key={i} className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center text-4xl backdrop-blur-sm">{e}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="bg-orange-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-2 flex gap-8 overflow-x-auto text-sm font-medium">
          {["🚚 Free Delivery","↩️ Easy Returns","🔒 Secure Payments","⭐ 4.8 Rated App"].map((item) => (
            <span key={item} className="whitespace-nowrap">{item}</span>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* ── Category Filter Pills ── */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategory(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium border transition-all ${
                category === cat
                  ? "bg-orange-500 text-white border-orange-500"
                  : "bg-white text-gray-600 border-gray-200 hover:border-orange-400 hover:text-orange-500"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* ── Toolbar: results + sort ── */}
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-bold text-gray-900" style={{ fontFamily: "'Syne', sans-serif" }}>
            {searchQuery ? `Results for "${searchQuery}"` : category === "All" ? "🛍️ All Products" : `📦 ${category}`}
            <span className="text-sm font-normal text-gray-500 ml-2">({total} items)</span>
          </h2>
          <select
            value={sort}
            onChange={(e) => handleSort(e.target.value)}
            className="input w-auto text-sm py-1.5"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* ── Product Grid ── */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card animate-pulse">
                <div className="bg-gray-200 h-52 rounded-t-2xl" />
                <div className="p-4 space-y-3">
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-8 bg-gray-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-6xl mb-4">😕</p>
            <p className="text-gray-500 text-lg">No products found</p>
            <button onClick={() => { setCategory("All"); setSearchQuery(""); fetchProducts({ category: "All", search: "" }); }} className="btn-primary mt-4">
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onToggleWishlist={handleToggleWishlist}
                  isWishlisted={wishlist.includes(product._id)}
                />
              ))}
            </div>

            {/* ── Pagination ── */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="btn-secondary px-4 py-2 disabled:opacity-40"
                >
                  ← Prev
                </button>
                {[...Array(totalPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setPage(i + 1)}
                    className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors ${
                      page === i + 1 ? "bg-orange-500 text-white" : "bg-white text-gray-600 border border-gray-200 hover:border-orange-400"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="btn-secondary px-4 py-2 disabled:opacity-40"
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 mt-16 py-10">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-orange-400 font-bold text-xl mb-2" style={{ fontFamily: "'Syne', sans-serif" }}>ShopWave</p>
          <p className="text-sm">© 2024 ShopWave. Built with MERN Stack.</p>
        </div>
      </footer>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default Home;
