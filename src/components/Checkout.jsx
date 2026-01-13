import React from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "./CheckoutForm";
import { FaCcVisa, FaCcMastercard, FaCcAmex } from "react-icons/fa";

// Initialize Stripe outside of component to avoid recreating on every render
const stripePromise = loadStripe(
  "pk_test_51RZ6jtK7j3CawUgRj8uQTmDOaSOwcxbYKcqIoaZWGfvSzo8bXtSFBNhtElHFD49wCIvbDPUYhK3rxr4mgLT2ew1S00EzEd9w0P"
);

const Checkout = ({ cartItems, clearCart }) => {
  const TAX_RATE = 0.1;

  const calculateSubtotal = () => {
    return cartItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const tax = subtotal * TAX_RATE;
    return subtotal + tax;
  };

  // If cart is empty, show empty cart message
  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="container mx-auto px-6 py-12 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8 text-center">Checkout</h1>
        <div className="text-center">
          <p className="text-lg text-gray-600 mb-4">Your cart is empty.</p>
          <a
            href="/shop"
            className="bg-blue-500 text-white px-6 py-3 rounded-full hover:bg-blue-600"
          >
            Continue Shopping
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8 text-center">Checkout</h1>
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Order Details Section */}
        <div className="w-full lg:w-1/2">
          <h2 className="text-xl font-bold mb-4">Order Summary</h2>
          <div className="bg-gray-50 p-4 rounded-lg">
            {cartItems.map((item, index) => (
              <div
                key={index}
                className="flex justify-between items-center mb-4 pb-4 border-b border-gray-200 last:border-b-0"
              >
                <div className="flex items-center">
                  <div className="w-16 h-16 mr-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">{item.name}</h3>
                    <p className="text-gray-600">
                      {item.quantity} x ${item.price.toFixed(2)}
                    </p>
                  </div>
                </div>
                <p className="font-semibold">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between">
                <p className="text-lg">Subtotal:</p>
                <p className="text-lg">${calculateSubtotal().toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-lg">Tax (10%):</p>
                <p className="text-lg">
                  ${(calculateSubtotal() * TAX_RATE).toFixed(2)}
                </p>
              </div>
              <div className="flex justify-between border-t pt-2">
                <p className="text-xl font-bold">Total:</p>
                <p className="text-xl font-bold">
                  ${calculateTotal().toFixed(2)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Form Section */}
        <div className="w-full lg:w-1/2">
          <h2 className="text-xl font-bold mb-4">Payment Information</h2>

          <div className="bg-white p-6 rounded-lg shadow-md border">
            {/* Stripe Elements Provider */}
            <Elements stripe={stripePromise}>
              <CheckoutForm
                total={calculateTotal()}
                cartItems={cartItems}
                clearCart={clearCart}
              />
            </Elements>

            {/* Accepted Cards */}
            <div className="mt-6 pt-4 border-t">
              <p className="text-sm text-gray-600 mb-2">We accept:</p>
              <div className="flex items-center space-x-3">
                <FaCcVisa className="text-2xl text-blue-600" />
                <FaCcMastercard className="text-2xl text-orange-500" />
                <FaCcAmex className="text-2xl text-blue-500" />
              </div>
            </div>

            {/* Security Notice */}
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <p className="text-sm text-green-700">
                🔒 Your payment information is secure and encrypted
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
