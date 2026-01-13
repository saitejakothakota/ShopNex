import {
  BrowserRouter as Router,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import {
  PopularCategories,
  TestimonialsSection,
  CTASection,
} from "./components/ModernHomeSections";

import Shop from "./components/Shop";
import Sale from "./components/Sale";
import Cart from "./components/Cart";
import Login from "./components/Login";
import Register from "./components/Register";
import AdminDashboard from "./components/AdminDashboard";
import Checkout from "./components/Checkout";
import Orders from "./components/Orders";
import Profile from "./components/Profile";
import ProductDetail from "./components/ProductDetail";
import FaqPage from "./components/FaqPage";
import Footer from "./components/Footer";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useState } from "react";

function App() {
  const [cartItems, setCartItems] = useState([]);

  // Add To Cart Function
  const addToCart = (product) => {
    const existingItem = cartItems.find((item) => item.id === product.id);

    if (existingItem) {
      if (existingItem.quantity + product.quantity > product.inventory) {
        toast.error(
          `Cannot add more than ${product.inventory} of "${product.name}" to the cart`
        );
        return;
      }

      setCartItems(
        cartItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + product.quantity }
            : item
        )
      );
    } else {
      if (product.quantity > product.inventory) {
        toast.error(
          `Cannot add more than ${product.inventory} of "${product.name}"`
        );
        return;
      }

      setCartItems([...cartItems, product]);
    }

    toast.success(`"${product.name}" added to cart`);
  };

  // Update Cart Quantity
  const updateQuantity = (product, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(product);
    } else {
      setCartItems(
        cartItems.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: newQuantity ? newQuantity : product.inventory,
              }
            : item
        )
      );
    }
  };

  // Remove From Cart
  const removeFromCart = (product) => {
    setCartItems(cartItems.filter((item) => item.id !== product.id));
  };

  // Clear Cart
  const clearCart = () => setCartItems([]);

  return (
    <Router>
      <AppContent
        cartItems={cartItems}
        addToCart={addToCart}
        updateQuantity={updateQuantity}
        removeFromCart={removeFromCart}
        clearCart={clearCart}
      />
    </Router>
  );
}

function AppContent({
  cartItems,
  addToCart,
  updateQuantity,
  removeFromCart,
  clearCart,
}) {
  const location = useLocation();
  const isHomePage = location.pathname === "/";

  return (
    <>
      {/* Toast Global */}
      <ToastContainer position="top-right" autoClose={3000} theme="light" />

      {/* Header */}
      <Header cartItems={cartItems} />

      {/* Apply padding-top except on Home */}
      <div className={isHomePage ? "" : "pt-20"}>

        <Routes>
          {/* Home */}
          <Route
            path="/"
            element={
              <>
                <HeroSection />
                <PopularCategories />
                <TestimonialsSection />
                <CTASection />
              </>
            }
          />

          {/* Shop */}
          <Route path="/shop" element={<Shop addToCart={addToCart} />} />

          {/* SALE PAGE */}
          <Route path="/sale" element={<Sale addToCart={addToCart} />} />

          {/* Cart */}
          <Route
            path="/cart"
            element={
              <Cart
                cartItems={cartItems}
                updateQuantity={updateQuantity}
                removeFromCart={removeFromCart}
              />
            }
          />

          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminDashboard />} />

          {/* Checkout */}
          <Route
            path="/checkout"
            element={<Checkout cartItems={cartItems} clearCart={clearCart} />}
          />

          {/* Orders */}
          <Route path="/orders" element={<Orders />} />

          {/* Profile */}
          <Route path="/profile" element={<Profile />} />

          {/* Product Detail */}
          <Route
            path="/product/:id"
            element={<ProductDetail addToCart={addToCart} />}
          />

          {/* FAQ */}
          <Route path="/faq" element={<FaqPage />} />

        </Routes>
      </div>

      {/* Footer only on Home */}
      {location.pathname === "/" && <Footer />}
    </>
  );
}

export default App;
