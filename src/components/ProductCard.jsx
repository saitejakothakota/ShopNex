import React, { useState, useEffect } from "react";
import { FiHeart, FiShoppingCart, FiStar, FiEye, FiTag } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import {
  auth,
  onAuthStateChanged,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  db,
  updateDoc,
  doc,
} from "../firebase";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";


const ProductCard = ({ product, addToCart, saleInfo = null }) => {
  const [quantity, setQuantity] = useState(1);
  const [user, setUser] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        checkWishlistStatus(currentUser.email);
      }
    });

    return () => unsubscribe();
  }, [product.id]);

  const checkWishlistStatus = async (userEmail) => {
    try {
      const wishlistQuery = query(
        collection(db, "wishlist"),
        where("userEmail", "==", userEmail),
        where("productId", "==", product.id)
      );
      const querySnapshot = await getDocs(wishlistQuery);

      if (!querySnapshot.empty) {
        const wishlistData = querySnapshot.docs[0].data();
        setIsWishlisted(wishlistData.isActive !== false);
      }
    } catch (error) {
      console.error("Error checking wishlist status:", error);
    }
  };

 

  // Calculate sale price if product is on sale
  const calculateSalePrice = () => {
    if (!saleInfo) return product.price;

    if (saleInfo.discountType === "percentage") {
      return product.price * (1 - saleInfo.discountValue / 100);
    } else {
      return Math.max(0, product.price - saleInfo.discountValue);
    }
  };

  const getSaleDiscount = () => {
    if (!saleInfo) return 0;

    if (saleInfo.discountType === "percentage") {
      return saleInfo.discountValue;
    } else {
      return Math.round((saleInfo.discountValue / product.price) * 100);
    }
  };

  const isOnSale = () => {
    return saleInfo && saleInfo.isActive;
  };

  const salePrice = calculateSalePrice();
  const discountPercentage = getSaleDiscount();

  const handleAddToCart = () => {
    const productToAdd = {
      ...product,
      quantity,
      // Use sale price if on sale
      price: isOnSale() ? salePrice : product.price,
      originalPrice: isOnSale() ? product.price : undefined,
      isOnSale: isOnSale(),
      saleInfo: isOnSale() ? saleInfo : undefined,
    };

    addToCart(productToAdd);
    toast.success(`${product.name} added to cart!`);
  };

  return (
    <div className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100">

      {/* Clickable Link covering image + product info */}
      <Link
        to={`/product/${product.id}`}
        className="block cursor-pointer"
      >
        {/* Image */}
        <div className="relative overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-72 object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {isOnSale() && (
            <div className="absolute top-4 left-4 z-10 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
             Sale {discountPercentage}% OFF
            </div>
          )}
        </div>

        {/* Product Info */}
        {/* 🔥 FIX: Added pb-16 so price never gets hidden behind Add to Cart */}
        <div className="p-6 pb-16">

          <p className="text-sm text-gray-500 uppercase tracking-wide font-small mb-2">
            {product.category}
          </p>

          <h3 className="text-lg font-semibold text-gray-600 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>

          {(product.brand || product.model) && (
            <p className="text-sm text-gray-600 mb-2">
              {[product.brand, product.model].filter(Boolean).join(" ")}
            </p>
          )}

          <div className="flex items-center mb-3">
            {[...Array(5)].map((_, i) => (
              <FiStar
                key={i}
                size={14}
                className={
                  i < Math.floor(parseFloat(product.rating || 4))
                    ? "text-yellow-400"
                    : "text-gray-300"
                }
              />
            ))}
            <span className="text-sm text-gray-500 ml-2">
              ({parseFloat(product.rating || 4).toFixed(1)}) •{" "}
              {product.reviewCount || 0} reviews
            </span>
          </div>

          <div className="flex items-center space-x-2">
            {isOnSale() ? (
              <>
                <span className="text-2xl font-bold text-red-600">
                  ${salePrice.toFixed(2)}
                </span>
                <span className="text-lg text-gray-500 line-through">
                  ${product.price.toFixed(2)}
                </span>
              </>
            ) : (
              <span className="text-2xl font-bold text-gray-900">
                ${product.price.toFixed(2)}
              </span>
            )}
          </div>

        </div>
      </Link>

      {/* Add to Cart Button */}
      <button
        onClick={handleAddToCart}
        disabled={product.inventory === 0}
        className={`absolute bottom-4 left-1/2 -translate-x-1/2 w-[90%] py-3 rounded-xl shadow-lg transition-all
        ${product.inventory === 0
            ? "bg-gray-400 text-white cursor-not-allowed"
            : "bg-blue-600 hover:bg-blue-700 text-white"}`}
      >
        {product.inventory === 0
          ? "Out of Stock"
          : isOnSale()
            ? `Add to Cart - $${salePrice.toFixed(2)}`
            : "Add to Cart"}
      </button>
    </div>
  );
};

export default ProductCard;
