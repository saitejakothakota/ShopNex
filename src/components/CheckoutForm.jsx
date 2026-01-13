import React, { useState, useEffect } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { toast } from "react-toastify";
import { addDoc, collection, db, auth, onAuthStateChanged } from "../firebase";
import { doc, getDoc, updateDoc, query, where, getDocs } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import emailjs from "@emailjs/browser";

const CheckoutForm = ({ total, cartItems = [], clearCart }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (!currentUser) {
        toast.error("Please login to complete your purchase");
        navigate("/login");
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!stripe || !elements || !user) return;
    if (!cartItems.length) {
      toast.error("Your cart is empty.");
      return;
    }

    setIsProcessing(true);
    const cardElement = elements.getElement(CardElement);

    try {
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: cardElement,
        billing_details: { email: user.email },
      });

      if (error) {
        toast.error(error.message);
        setIsProcessing(false);
        return;
      }

      console.log("Payment Method created:", paymentMethod.id);

      const q = query(
        collection(db, "users"),
        where("uid", "==", user.uid)
      );
      const querySnapshot = await getDocs(q);
      const userName = querySnapshot.empty ? "Customer" : querySnapshot.docs[0].data().displayName;
      // Save order to Firestore
      const orderData = {
        userEmail: user.email,
        userId: user.uid,
        user_name: userName,
        items: cartItems.map((item) => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        totalAmount: total,
        paymentMethodId: paymentMethod.id,
        status: "processing",
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, "orders"), orderData);
      console.log("Order saved with ID: ", docRef.id);


      // Update Inventory
      for (const item of cartItems) {
        const productRef = doc(db, "products", item.id);
        const productSnap = await getDoc(productRef);

        if (productSnap.exists()) {
          const currentInventory = productSnap.data().inventory || 0;
          if (item.quantity > currentInventory) {
            toast.error(`Only ${currentInventory} items available for ${item.name}`);
            setIsProcessing(false);
            return;
          }
          const newInventory = Math.max(0, currentInventory - item.quantity);
          await updateDoc(productRef, { inventory: newInventory });
        }
      }

      // --- Send order confirmation email ---
      try {
        const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const taxAmount = (subtotal * 0.10).toFixed(2);
        const emailParams = {
          email: user.email,
          user_name : userName,
          order_id: docRef.id,  // Firestore document ID
          orders: cartItems.map(item => ({
            image_url: item.image,
            name: item.name,
            units: item.quantity,
            price: item.price.toFixed(2),
          })),
          cost: {
            shipping: "Free",
            tax: taxAmount,
            total: total.toFixed(2),
          },
        };

        await emailjs.send(
          "service_uwr93lo",
          "template_sk9rl7u",
          emailParams,
          "1N9iZaO3UrwejSg0X"
        );

        console.log("Order confirmation email sent!");
      } catch (emailError) {
        console.error("Failed to send email:", emailError);
      }

      toast.success("Payment successful! Order placed.");
      clearCart();
      navigate("/orders");

    } catch (error) {
      console.error("Payment error:", error);
      toast.error("Payment failed. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-8">
        <p className="mb-4">Please login to complete your purchase.</p>
        <button
          onClick={() => navigate("/login")}
          className="bg-blue-500 text-white px-6 py-3 rounded-full hover:bg-blue-600"
        >
          Login
        </button>
      </div>
    );
  }

  const cardElementOptions = {
    style: {
      base: { fontSize: "16px", color: "#424770", "::placeholder": { color: "#aab7c4" } },
      invalid: { color: "#9e2146" },
    },
  };

  return (
    <div>
      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-sm text-gray-600"><strong>Order for:</strong> {user.email}</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Card Information</label>
          <div className="border rounded-lg p-3 bg-white">
            <CardElement options={cardElementOptions} />
          </div>
        </div>

        <button
          type="submit"
          disabled={!stripe || isProcessing || !user}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-semibold py-3 px-4 rounded-lg transition-colors"
        >
          {isProcessing ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Processing...
            </div>
          ) : (`Pay $${total.toFixed(2)}`)}
        </button>
      </form>

      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700 font-medium mb-1">Test Card Numbers:</p>
        <p className="text-xs text-blue-600">
          • Visa: 4242 4242 4242 4242<br />
          • Mastercard: 5555 5555 5555 4444<br />
          • Use any future expiry date and any 3-digit CVC
        </p>
      </div>
    </div>
  );
};

export default CheckoutForm;
