import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Home          from "./pages/Home";
import Login         from "./pages/Login";
import Register      from "./pages/Register";
import ProductDetail from "./pages/ProductDetail";
import Cart          from "./pages/Cart";
import Checkout      from "./pages/Checkout";
import Orders        from "./pages/Orders";
import Wishlist      from "./pages/Wishlist";
import Profile       from "./pages/Profile";

import AdminLayout   from "./pages/admin/AdminLayout";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders   from "./pages/admin/AdminOrders";
import AdminCoupons  from "./pages/admin/AdminCoupons";
import AdminUsers    from "./pages/admin/AdminUsers";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/"            element={<Home />} />
          <Route path="/login"       element={<Login />} />
          <Route path="/register"    element={<Register />} />
          <Route path="/product/:id" element={<ProductDetail />} />
          <Route path="/cart"        element={<Cart />} />
          <Route path="/checkout"    element={<Checkout />} />
          <Route path="/orders"      element={<Orders />} />
          <Route path="/wishlist"    element={<Wishlist />} />
          <Route path="/profile"     element={<Profile />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index            element={<AdminProducts />} />
            <Route path="products"  element={<AdminProducts />} />
            <Route path="orders"    element={<AdminOrders />} />
            <Route path="coupons"   element={<AdminCoupons />} />
            <Route path="users"     element={<AdminUsers />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
