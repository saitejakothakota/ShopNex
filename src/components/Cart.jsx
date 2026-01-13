import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  auth,
  onAuthStateChanged,
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
} from "../firebase";
import { db } from "../firebase";
import {
  FiShoppingCart,
  FiPlus,
  FiMinus,
  FiTrash2,
  FiShoppingBag,
  FiArrowRight,
  FiHeart,
  FiTag,
  FiTruck,
  FiShield,
  FiCreditCard,
} from "react-icons/fi";
import { toast } from "react-toastify";

const Cart = ({ cartItems, updateQuantity, removeFromCart }) => {
  const TAX_RATE = 0.1;
  const SHIPPING_THRESHOLD = 50;
  const SHIPPING_COST = 9.99;
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [appliedPromoCode, setAppliedPromoCode] = useState(null);
  const [promoLoading, setPromoLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const calculateSubtotal = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  const calculateOriginalSubtotal = () => {
    return cartItems.reduce((total, item) => {
      const originalPrice = item.originalPrice || item.price;
      return total + originalPrice * item.quantity;
    }, 0);
  };

  const calculateTotalSavings = () => {
    return cartItems.reduce((total, item) => {
      if (item.isOnSale && item.originalPrice) {
        const savings = (item.originalPrice - item.price) * item.quantity;
        return total + savings;
      }
      return total;
    }, 0);
  };

  const calculateShipping = () => {
    const subtotal = calculateSubtotal();
    return subtotal >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const shipping = calculateShipping();
    const tax = subtotal * TAX_RATE;
    const discountAmount = (subtotal * discount) / 100;
    return subtotal + shipping + tax - discountAmount;
  };

  const handleQuantityUpdate = (item, newQuantity) => {
  // Prevent quantity going below 1
  if (newQuantity < 1) {
    handleRemoveItem(item);
    return;
  }

  // Prevent quantity exceeding inventory
  if (newQuantity > item.inventory) {
    return;
  }

  updateQuantity(item, newQuantity);
};


  const handleRemoveItem = (item) => {
    removeFromCart(item);
    toast.success(`${item.name} removed from cart`);
  };

  const handlePromoCode = async () => {
    if (!promoCode.trim()) {
      toast.error("Please enter a promo code");
      return;
    }

    if (!user) {
      toast.error("Please login to use promo codes");
      return;
    }

    setPromoLoading(true);

    try {
      // Check if promo code exists and belongs to current user
      const promoQuery = query(
        collection(db, "user_promo_codes"),
        where("code", "==", promoCode.toUpperCase()),
        where("userId", "==", user.uid)
      );
      const promoSnapshot = await getDocs(promoQuery);

      if (promoSnapshot.empty) {
        toast.error("Invalid promo code or not available for your account");
        setPromoLoading(false);
        return;
      }

      const promoDoc = promoSnapshot.docs[0];
      const promoData = promoDoc.data();

      // Check if already used
      if (promoData.used) {
        toast.error("This promo code has already been used");
        setPromoLoading(false);
        return;
      }

      // Check if expired
      if (new Date(promoData.expiresAt) < new Date()) {
        toast.error("This promo code has expired");
        setPromoLoading(false);
        return;
      }

      // Apply the discount
      setDiscount(promoData.discount);
      setAppliedPromoCode(promoData);
      toast.success(`Promo code applied! ${promoData.discount}% discount`);
    } catch (error) {
      console.error("Error applying promo code:", error);
      toast.error("Failed to apply promo code");
    } finally {
      setPromoLoading(false);
    }
  };

  const removePromoCode = () => {
    setPromoCode("");
    setDiscount(0);
    setAppliedPromoCode(null);
    toast.info("Promo code removed");
  };

  const handleCheckout = async () => {
    if (user) {
      // Mark promo code as used before checkout
      if (appliedPromoCode) {
        try {
          const promoQuery = query(
            collection(db, "user_promo_codes"),
            where("code", "==", appliedPromoCode.code),
            where("userId", "==", user.uid)
          );
          const promoSnapshot = await getDocs(promoQuery);

          if (!promoSnapshot.empty) {
            const promoDocRef = doc(
              db,
              "user_promo_codes",
              promoSnapshot.docs[0].id
            );
            await updateDoc(promoDocRef, {
              used: true,
              usedAt: new Date().toISOString(),
            });
          }
        } catch (error) {
          console.error("Error marking promo code as used:", error);
        }
      }
      navigate("/checkout");
    } else {
      navigate("/login");
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            {/* Empty Cart State */}
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <div className="w-32 h-32 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <FiShoppingCart size={64} className="text-gray-400" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Your Cart is Empty
              </h1>
              <p className="text-gray-600 text-lg mb-8">
                Looks like you haven't added anything to your cart yet. Start
                shopping to fill it up!
              </p>
              <button
                onClick={() => navigate("/shop")}
                className="bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-4 px-8 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                Start Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const subtotal = calculateSubtotal();
  const originalSubtotal = calculateOriginalSubtotal();
  const totalSavings = calculateTotalSavings();
  const shipping = calculateShipping();
  const tax = subtotal * TAX_RATE;
  const discountAmount = (subtotal * discount) / 100;
  const total = calculateTotal();
  const hasOnSaleItems = cartItems.some((item) => item.isOnSale);

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Shopping Cart
            </h1>
            <p className="text-gray-600">
              {cartItems.length} {cartItems.length === 1 ? "item" : "items"} in
              your cart
            </p>
            {hasOnSaleItems && (
              <div className="mt-2 flex items-center space-x-2 text-green-600">
                <FiTag size={16} />
                <span className="font-medium">
                  You're saving ${totalSavings.toFixed(2)} with current sales!
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item, index) => (
                <div
                  key={index}
                  className={`bg-white rounded-2xl shadow-sm border p-6 hover:shadow-lg transition-all duration-300 ${
                    item.isOnSale ? "border-red-200" : "border-gray-100"
                  }`}
                >
                  <div className="flex items-center space-x-6">
                    {/* Product Image */}
                    <div className="w-24 h-24 flex-shrink-0 relative">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-xl border border-gray-200"
                        onError={(e) => {
                          e.target.src =
                            "https://via.placeholder.com/96x96?text=No+Image";
                        }}
                      />
                      {/* Sale Badge */}
                      {item.isOnSale && (
                        <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                          SALE
                        </div>
                      )}
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {item.name}
                      </h3>
                      <p className="text-gray-600 text-sm mb-2 capitalize">
                        {item.category}
                      </p>

                      {/* Price Display */}
                      <div className="flex items-center space-x-2">
                        {item.isOnSale && item.originalPrice ? (
                          <>
                            <span className="text-2xl font-bold text-red-600">
                              ${item.price.toFixed(2)}
                            </span>
                            <span className="text-lg text-gray-500 line-through">
                              ${item.originalPrice.toFixed(2)}
                            </span>
                            <span className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium">
                              Save $
                              {(item.originalPrice - item.price).toFixed(2)}
                            </span>
                          </>
                        ) : (
                          <span className="text-2xl font-bold text-blue-600">
                            ${item.price.toFixed(2)}
                          </span>
                        )}
                      </div>

                      {/* Sale Info */}
                      {item.isOnSale && item.saleInfo && (
                        <div className="mt-2 text-sm text-red-600">
                          <span className="font-medium">
                            {item.saleInfo.title}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() =>
                          handleQuantityUpdate(item, item.quantity - 1)
                        }
                        className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
                      >
                        <FiMinus size={16} />
                      </button>
                      <span className="w-12 text-center font-semibold text-lg">
                        {item.quantity}
                      </span>
                      <button
                           onClick={() =>
                             handleQuantityUpdate(item, item.quantity + 1)
                           }
                        disabled={item.quantity >= item.inventory}
                  className={`w-10 h-10 rounded-full border border-gray-300 
    flex items-center justify-center transition-colors
    ${item.quantity >= item.inventory
      ? "opacity-50 cursor-not-allowed"
      : "hover:bg-gray-50"}
  `}
>
  <FiPlus size={16} />
</button>

                    </div>

                    {/* Item Total */}
                    <div className="text-right">
                      <p className="text-xl font-bold text-gray-900">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                      {item.isOnSale && item.originalPrice && (
                        <p className="text-sm text-gray-500 line-through">
                          Was ${(item.originalPrice * item.quantity).toFixed(2)}
                        </p>
                      )}
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => handleRemoveItem(item)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="Remove item"
                    >
                      <FiTrash2 size={20} />
                    </button>
                  </div>
                </div>
              ))}

              {/* Continue Shopping */}
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <button
                  onClick={() => navigate("/shop")}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
                >
                  <FiArrowRight size={16} className="rotate-180" />
                  <span>Continue Shopping</span>
                </button>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 sticky top-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">
                  Order Summary
                </h2>

                {/* Sale Savings Banner */}
                {hasOnSaleItems && totalSavings > 0 && (
                  <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                    <div className="flex items-center space-x-2 mb-2">
                      <FiTag className="text-green-600" size={16} />
                      <span className="font-semibold text-green-800">
                        Sale Savings!
                      </span>
                    </div>
                    <div className="text-sm text-green-700">
                      <p>Original Total: ${originalSubtotal.toFixed(2)}</p>
                      <p>Sale Price: ${subtotal.toFixed(2)}</p>
                      <p className="font-bold text-green-800">
                        You Save: ${totalSavings.toFixed(2)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Promo Code */}
                <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Promo Code
                  </label>
                  {appliedPromoCode ? (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-green-800 font-medium">
                            Code Applied: {appliedPromoCode.code}
                          </p>
                          <p className="text-green-600 text-sm">
                            {appliedPromoCode.discount}% discount
                          </p>
                        </div>
                        <button
                          onClick={removePromoCode}
                          className="text-green-600 hover:text-green-800 font-medium text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex space-x-2">
                      <input
                        type="text"
                        value={promoCode}
                        onChange={(e) =>
                          setPromoCode(e.target.value.toUpperCase())
                        }
                        placeholder="Enter promo code"
                        className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={promoLoading}
                      />
                      <button
                        onClick={handlePromoCode}
                        disabled={promoLoading || !promoCode.trim()}
                        className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                      >
                        {promoLoading ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            <span>Checking...</span>
                          </>
                        ) : (
                          <span>Apply</span>
                        )}
                      </button>
                    </div>
                  )}
                  <p className="text-xs text-gray-500 mt-2">
                    💡 Get promo codes from your profile page!
                  </p>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 mb-6">
                  {hasOnSaleItems && (
                    <>
                      <div className="flex justify-between text-gray-600">
                        <span>Original Price</span>
                        <span>${originalSubtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-red-600 font-medium">
                        <span>Sale Discount</span>
                        <span>-${totalSavings.toFixed(2)}</span>
                      </div>
                    </>
                  )}

                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Promo Discount ({discount}%)</span>
                      <span>-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>
                      {shipping === 0 ? (
                        <span className="text-green-600 font-medium">FREE</span>
                      ) : (
                        `$${shipping.toFixed(2)}`
                      )}
                    </span>
                  </div>

                  <div className="flex justify-between text-gray-600">
                    <span>Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>

                  <div className="border-t border-gray-200 pt-3">
                    <div className="flex justify-between text-xl font-bold text-gray-900">
                      <span>Total</span>
                      <span>${total.toFixed(2)}</span>
                    </div>
                    {(hasOnSaleItems || discount > 0) && (
                      <p className="text-sm text-green-600 font-medium mt-1">
                        Total Savings: $
                        {(totalSavings + discountAmount).toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Free Shipping Progress */}
                {shipping > 0 && (
                  <div className="mb-6 p-4 bg-blue-50 rounded-xl">
                    <div className="flex items-center space-x-2 mb-2">
                      <FiTruck className="text-blue-600" size={16} />
                      <span className="text-sm font-medium text-blue-900">
                        Add ${(SHIPPING_THRESHOLD - subtotal).toFixed(2)} more
                        for FREE shipping!
                      </span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${Math.min(
                            (subtotal / SHIPPING_THRESHOLD) * 100,
                            100
                          )}%`,
                        }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Checkout Button */}
                <button
                  onClick={handleCheckout}
                  className="w-full bg-gradient-to-r from-green-600 to-green-700 text-white font-semibold py-4 px-6 rounded-xl hover:from-green-700 hover:to-green-800 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center space-x-2 mb-4"
                >
                  <FiShoppingBag size={20} />
                  <span>Proceed to Checkout</span>
                </button>

                {/* Security Badges */}
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <FiShield className="text-green-500" size={16} />
                    <span>Secure checkout guaranteed</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiCreditCard className="text-blue-500" size={16} />
                    <span>Multiple payment options</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <FiTruck className="text-purple-500" size={16} />
                    <span>Fast & reliable delivery</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
