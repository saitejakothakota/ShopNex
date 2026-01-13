import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  FiShoppingCart,
  FiUser,
  FiMenu,
  FiX,
  FiLogOut,
  FiPercent,
  FiShoppingBag,
} from "react-icons/fi";
import { auth, onAuthStateChanged, signOut } from "../firebase";

const Header = ({ cartItems = [] }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const isHomePage = location.pathname === "/";

  useEffect(() => {
    const unSub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user || null);
    });
    return () => unSub();
  }, []);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const logoutHandler = async () => {
    await signOut(auth);
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userId");
    navigate("/login");
    setIsMobileMenuOpen(false);
  };

  const baseTextClass =
    isScrolled || !isHomePage ? "text-gray-700" : "text-white";

  const navLinkClass = (extra = "") =>
    `hover:scale-105 transition ${baseTextClass} ${extra}`;

  return (
    <header
      className={`fixed top-0 left-0 w-full z-[999] transition-all ${
        isScrolled || !isHomePage
          ? "bg-white shadow-md border-b border-gray-200"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-3 md:py-4">

        {/* Logo */}
        <Link
          to="/"
          className={`text-xl font-bold ${
            isScrolled || !isHomePage ? "text-gray-800" : "text-white"
          }`}
        >
          ShopNex
        </Link>

        {/* Center Nav */}
        <nav className="hidden md:flex items-center space-x-6 font-medium">
          <Link to="/" className={navLinkClass()}>
            Home
          </Link>

          <Link
            to="/sale"
            className={`flex items-center gap-1 hover:scale-105 transition ${
              isScrolled || !isHomePage
                ? "text-red-600 hover:text-red-700"
                : "text-red-200 hover:text-white"
            }`}
          >
            <FiPercent size={15} /> Sale
          </Link>

          <Link to="/shop" className={navLinkClass()}>
            Shop
          </Link>
        </nav>

        {/* Right Section Desktop: Orders | Profile | Cart | Logout */}
        <div className="hidden md:flex items-center space-x-4">

          {currentUser ? (
            <>
              {/* Orders */}
              <Link
                to="/orders"
                className={navLinkClass("flex items-center gap-1")}
              >
                <FiShoppingBag size={18} />
                <span>Orders</span>
              </Link>

              {/* Profile */}
              <Link
                to="/profile"
                className={navLinkClass("flex items-center gap-1")}
              >
                <FiUser size={18} />
                <span>Profile</span>
              </Link>

              {/* Cart */}
              <Link
                to="/cart"
                className={`relative transition flex items-center gap-1 ${baseTextClass}`}
              >
                <FiShoppingCart size={20} />
                <span>Cart</span>
                {cartItems.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs font-bold rounded-full px-1.5">
                    {cartItems.length}
                  </span>
                )}
              </Link>

              {/* Logout */}
              <button
                onClick={logoutHandler}
                className={navLinkClass("flex items-center gap-1")}
              >
                <FiLogOut size={18} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className={navLinkClass("flex items-center gap-1")}
            >
              <FiUser size={18} />
              <span>Login</span>
            </Link>
          )}
        </div>

        {/* Mobile cart icon + hamburger */}
        <div className="md:hidden flex items-center space-x-3">
          <Link
            to="/cart"
            className={`relative transition ${baseTextClass}`}
          >
            <FiShoppingCart size={22} />
            {cartItems.length > 0 && (
              <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs font-bold rounded-full px-1.5">
                {cartItems.length}
              </span>
            )}
          </Link>

          <button
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className={`${baseTextClass}`}
          >
            {isMobileMenuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-white border-t shadow py-3 space-y-2 px-4">
          <Link to="/" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
          <Link to="/sale" onClick={() => setIsMobileMenuOpen(false)}>Sale</Link>
          <Link to="/shop" onClick={() => setIsMobileMenuOpen(false)}>Shop</Link>

          {currentUser ? (
            <>
              <Link
                to="/orders"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-1"
              >
                <FiShoppingBag size={16} /> Orders
              </Link>
              <Link
                to="/profile"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-1"
              >
                <FiUser size={16} /> Profile
              </Link>

              <button
                onClick={logoutHandler}
                className="flex items-center gap-1 text-left"
              >
                <FiLogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-1"
            >
              <FiUser size={16} /> Login
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
