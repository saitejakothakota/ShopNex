import React, { useEffect, useState } from "react";
import {
  query,
  where,
  getDocs,
  getDoc,
  collection,
  db,
  auth,
  onAuthStateChanged,
  addDoc,
  updateDoc,
  doc,
} from "../firebase";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import {
  FiShoppingBag,
  FiCalendar,
  FiEye,
  FiPackage,
  FiTruck,
  FiCheckCircle,
  FiClock,
  FiMapPin,
  FiCreditCard,
  FiRefreshCw,
  FiDollarSign,
  FiAlertCircle,
  FiX,
  FiSend,
  FiStar,
  FiMessageSquare,
} from "react-icons/fi";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [returnRequest, setReturnRequest] = useState({
    orderId: "",
    type: "return", // "return" or "refund"
    reason: "",
    description: "",
    items: [],
  });
  const [submittingReturn, setSubmittingReturn] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({
    productId: "",
    orderId: "",
    rating: 0,
    comment: "",
  });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const returnReasons = [
    "Defective/Damaged product",
    "Wrong item received",
    "Item not as described",
    "Size/fit issues",
    "Changed mind",
    "Better price found elsewhere",
    "Late delivery",
    "Quality not as expected",
    "Other",
  ];

  useEffect(() => {
    if (user) {
      fetchUserReviews(user.email);
    }
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchOrders(currentUser.email);
      } else {
        setLoading(false);
        toast.error("Please login to view your orders");
      }
    });

    return () => unsubscribe();
  }, [user]);

  const fetchUserReviews = async (userEmail) => {
    try {
      const reviewsQuery = query(
        collection(db, "reviews"),
        where("userEmail", "==", userEmail)
      );
      const querySnapshot = await getDocs(reviewsQuery);
      const fetchedReviews = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setReviews(fetchedReviews);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  // Helper to get review by productId
  const getReviewByProduct = (productId) =>
    reviews.find((r) => r.productId === productId);

  // Submit review function
  const submitReview = async () => {
    if (!newReview.rating || !newReview.comment.trim()) {
      toast.error("Please provide a rating and comment.");
      return;
    }
    setIsSubmittingReview(true);
    try {
      // Add review to Firestore
      await addDoc(collection(db, "reviews"), {
        ...newReview,
        userEmail: user.email,
        userName: user.displayName || user.email.split("@")[0],
        createdAt: new Date().toISOString(),
      });

      // Update local state
      setReviews([
        ...reviews,
        {
          ...newReview,
          userEmail: user.email,
          userName: user.displayName || user.email.split("@")[0],
          createdAt: new Date().toISOString(),
        },
      ]);

      toast.success("Review submitted successfully!");
      // Reset form
      setNewReview({ productId: "", orderId: "", rating: 0, comment: "" });
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error("Failed to submit review.");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const fetchOrders = async (userEmail) => {
    try {
      if (!userEmail) {
        toast.error("User email not found. Please login.");
        setLoading(false);
        return;
      }

      const ordersQuery = query(
        collection(db, "orders"),
        where("userEmail", "==", userEmail)
      );
      const querySnapshot = await getDocs(ordersQuery);

      const fetchedOrders = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Sort by creation date (newest first)
      fetchedOrders.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      if (fetchedOrders.length === 0) {
        toast.info("No orders found.");
      }

      setOrders(fetchedOrders);
    } catch (error) {
      console.error("Error fetching orders: ", error);
      toast.error("Failed to retrieve orders.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return <FiCheckCircle className="text-green-500" size={20} />;
      case "processing":
        return <FiClock className="text-blue-500" size={20} />;
      case "shipped":
        return <FiTruck className="text-purple-500" size={20} />;
      case "return_requested":
        return <FiRefreshCw className="text-orange-500" size={20} />;
      case "return_approved":
        return <FiCheckCircle className="text-green-500" size={20} />;
      case "return_rejected":
        return <FiX className="text-red-500" size={20} />;
      case "refund_requested":
        return <FiDollarSign className="text-orange-500" size={20} />;
      case "refund_processed":
        return <FiCheckCircle className="text-green-500" size={20} />;
      case "refund_rejected":
        return <FiX className="text-red-500" size={20} />;
      default:
        return <FiPackage className="text-gray-500" size={20} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "processing":
        return "bg-blue-100 text-blue-800";
      case "shipped":
        return "bg-purple-100 text-purple-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "return_requested":
        return "bg-orange-100 text-orange-800";
      case "return_approved":
        return "bg-green-100 text-green-800";
      case "return_rejected":
        return "bg-red-100 text-red-800";
      case "refund_requested":
        return "bg-yellow-100 text-yellow-800";
      case "refund_processed":
        return "bg-green-100 text-green-800";
      case "refund_rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status) => {
    switch (status?.toLowerCase()) {
      case "return_requested":
        return "Return Requested";
      case "return_approved":
        return "Return Approved";
      case "return_rejected":
        return "Return Rejected";
      case "refund_requested":
        return "Refund Requested";
      case "refund_processed":
        return "Refund Processed";
      case "refund_rejected":
        return "Refund Rejected";
      default:
        return (status || "Completed").toUpperCase();
    }
  };

  const handleCancelOrder = async (orderId) => {
    try {
      const orderRef = doc(db, "orders", orderId);
      const orderSnap = await getDoc(orderRef);

      if (!orderSnap.exists()) {
        toast.error("Order not found");
        return;
      }
      const liveStatus = (orderSnap.data().status || "").toLowerCase().trim();
      if (liveStatus === "delivered") {
        toast.error("Cannot cancel an order that has been delivered.");
        return;
      }
      if (liveStatus === "cancelled") {
        toast.info("Order is already cancelled.");
        return;
      }

      //Canceling order
      await updateDoc(orderRef, {
        status: "cancelled",
        updatedAt: new Date().toISOString(),
      });
      toast.success("Order cancelled successfully.");
      fetchOrders(user.email);
    } catch (error) {
      console.error("Error cancelling order:", error);
      toast.error("Failed to cancel order. Please try again.");
    }
  };

  const canRequestReturn = (order) => {
    const orderDate = new Date(order.createdAt);
    const daysSinceOrder = Math.floor(
      (new Date() - orderDate) / (1000 * 60 * 60 * 24)
    );
    const currentStatus = order.status?.toLowerCase() || "completed";

    return (
      daysSinceOrder <= 30 &&
      ![
        "return_requested",
        "return_approved",
        "refund_requested",
        "refund_processed",
        "cancelled",
      ].includes(currentStatus)
    );
  };

  const openReturnModal = (order, type) => {
    setReturnRequest({
      orderId: order.id,
      type: type,
      reason: "",
      description: "",
      items: order.items.map((item) => ({ ...item, selected: true })),
    });
    setShowReturnModal(true);
  };

  const submitReturnRequest = async () => {
    if (!returnRequest.reason) {
      toast.error("Please select a reason for the " + returnRequest.type);
      return;
    }

    if (!returnRequest.description.trim()) {
      toast.error("Please provide a description");
      return;
    }

    const selectedItems = returnRequest.items.filter((item) => item.selected);
    if (selectedItems.length === 0) {
      toast.error("Please select at least one item to " + returnRequest.type);
      return;
    }

    setSubmittingReturn(true);

    try {
      // Create return/refund request
      await addDoc(collection(db, "return_requests"), {
        orderId: returnRequest.orderId,
        userEmail: user.email,
        userId: user.uid,
        user_name: user.user_name,
        type: returnRequest.type,
        reason: returnRequest.reason,
        description: returnRequest.description,
        items: selectedItems,
        status: "pending",
        requestedAt: new Date().toISOString(),
        totalAmount: selectedItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        ),
      });

      // Update order status
      const orderRef = doc(db, "orders", returnRequest.orderId);
      await updateDoc(orderRef, {
        status:
          returnRequest.type === "return"
            ? "return_requested"
            : "refund_requested",
        updatedAt: new Date().toISOString(),
      });

      toast.success(
        `${returnRequest.type === "return" ? "Return" : "Refund"
        } request submitted successfully!`
      );
      setShowReturnModal(false);
      fetchOrders(user.email); // Refresh orders
    } catch (error) {
      console.error("Error submitting return request:", error);
      toast.error("Failed to submit request. Please try again.");
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-white rounded-2xl shadow-lg p-12">
              <FiShoppingBag size={64} className="mx-auto text-gray-400 mb-6" />
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                Your Orders
              </h1>
              <p className="text-lg text-gray-600 mb-8">
                Please login to view your orders.
              </p>
              <button
                onClick={() => (window.location.href = "/login")}
                className="bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 transition-colors"
              >
                Login to Continue
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Your Orders
            </h1>
            <p className="text-gray-600">Track and manage your purchases</p>
            {user?.email && (
              <div className="mt-4 flex items-center space-x-2 text-sm text-gray-600">
                <FiMapPin size={16} />
                <span>
                  Logged in as: <strong>{user.email}</strong>
                </span>
              </div>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-16">
              <ClipLoader size={50} color={"#3B82F6"} loading={loading} />
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
              <FiShoppingBag size={64} className="mx-auto text-gray-400 mb-6" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                No Orders Yet
              </h2>
              <p className="text-gray-600 mb-8">
                Start shopping to see your orders here!
              </p>
              <button
                onClick={() => (window.location.href = "/shop")}
                className="bg-blue-600 text-white px-8 py-3 rounded-xl hover:bg-blue-700 transition-colors"
              >
                Start Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-300"
                >
                  {/* Order Header */}
                  <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                          <FiShoppingBag className="text-white" size={24} />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">
                            Order #{order.id.slice(-8).toUpperCase()}
                          </h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600">
                            <div className="flex items-center space-x-1">
                              <FiCalendar size={14} />
                              <span>
                                {new Date(order.createdAt).toLocaleDateString(
                                  "en-US",
                                  {
                                    year: "numeric",
                                    month: "long",
                                    day: "numeric",
                                  }
                                )}{" "}
                                at{" "}
                                {new Date(order.createdAt).toLocaleTimeString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="text-3xl font-bold text-green-600 mb-2">
                          ${parseFloat(order.totalAmount).toFixed(2)}
                        </p>
                        <div
                          className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                            order.status || "processing"
                          )}`}
                        >
                          {getStatusIcon(order.status || "processing")}
                          <span>
                            {getStatusText(order.status || "processing")}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-lg font-semibold text-gray-900">
                        Items ({order.items.length})
                      </h4>
                      <div className="flex space-x-3">
                        <button
                          onClick={() =>
                            setSelectedOrder(
                              selectedOrder?.id === order.id ? null : order
                            )
                          }
                          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
                        >
                          <FiEye size={16} />
                          <span>
                            {selectedOrder?.id === order.id
                              ? "Hide Details"
                              : "View Details"}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Cancel/Return/Refund Actions */}
                    {order.status !== "cancelled" && order.status !== "refund_processed" && order.status !== "refund_rejected" && (
                      <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                        <div className="flex items-center space-x-2 mb-3">
                          <FiAlertCircle className="text-yellow-600" size={16} />
                          {order.status === "refund_requested" ? (
                            <span className="text-sm font-medium text-yellow-800">
                              Return requested. Our team will process it shortly.
                            </span>
                          ) : (order.status !== "delivered" ? (
                            <span className="text-sm font-medium text-yellow-800">
                              Are you sure you want to cancel your order?
                            </span>
                          ) : (
                            <span className="text-sm font-medium text-yellow-800">
                              Need to return or get a refund? You have 30 days from purchase.
                            </span>
                          ))}
                        </div>
                        <div>
                          {order.status !== "delivered" && order.status !== "cancelled" && order.status !== "refund_requested" && (
                            <button
                              className="btn-cancel flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm"
                              onClick={() => handleCancelOrder(order.id)}
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                        {order.status === "delivered" && canRequestReturn(order) && (
                          <div className="flex space-x-3">
                            <button
                              onClick={() => openReturnModal(order, "refund")}
                              className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm"
                            >
                              <FiDollarSign size={14} />
                              <span>Return and Refund</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Items Grid Preview */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-4">
                      {order.items.slice(0, 4).map((item, index) => (
                        <>
                          {/* Item Card */}
                          <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                            <div className="w-12 h-12 flex-shrink-0">
                              {item.image ? (
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className="w-full h-full object-cover rounded-lg"
                                  onError={(e) => {
                                    e.target.src = "https://via.placeholder.com/48x48?text=No+Image";
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                                  <FiPackage className="text-gray-400" size={16} />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
                              <p className="text-xs text-gray-600">${item.price} × {item.quantity}</p>
                            </div>
                          </div>

                          {/* Review Section: Only if delivered */}
                          {order.status === "delivered" && (
                            <div className="mt-2 p-3 bg-white border border-gray-200 rounded-lg w-full col-span-full">
                              {reviews.find((rev) => rev.productId === item.id && rev.userEmail === user.email) ? (
                                <p className="text-sm text-gray-600">
                                  You rated {reviews.find((rev) => rev.productId === item.id && rev.userEmail === user.email).rating} star{reviews.find((rev) => rev.productId === item.id && rev.userEmail === user.email).rating > 1 ? "s" : ""}: "{reviews.find((rev) => rev.productId === item.id && rev.userEmail === user.email).comment}"
                                </p>
                              ) : (
                                <div>
                                  {/* Feedback Prompt */}
                                  <p className="text-sm text-gray-700 mb-2 font-medium">
                                    Did you love this product? Please provide your feedback:
                                  </p>

                                  {/* Star Rating */}
                                  <div className="flex items-center space-x-1 mb-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                      <button
                                        key={star}
                                        type="button"
                                        onClick={() =>
                                          setNewReview({
                                            ...newReview,
                                            rating: star,
                                            productId: item.id,
                                            orderId: order.id,
                                          })
                                        }
                                        className={star <= newReview.rating ? "text-yellow-400" : "text-gray-300"}
                                      >
                                        <FiStar size={20} className={star <= newReview.rating ? "fill-current" : ""} />
                                      </button>
                                    ))}
                                  </div>
                                  <textarea
                                    value={newReview.comment}
                                    onChange={(e) =>
                                      setNewReview({
                                        ...newReview,
                                        comment: e.target.value,
                                        productId: item.id,
                                        orderId: order.id,
                                      })
                                    }
                                    className="w-full border p-2 rounded mb-2"
                                    placeholder="Write your review..."
                                  />
                                  <button
                                    onClick={submitReview}
                                    disabled={isSubmittingReview}
                                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                                  >
                                    {isSubmittingReview ? "Submitting..." : "Submit Review"}
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      ))}

                      {order.items.length > 4 && (
                        <div className="flex items-center justify-center p-3 bg-gray-100 rounded-lg">
                          <span className="text-sm text-gray-600">
                            +{order.items.length - 4} more items
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Expandable Order Details */}
                    {selectedOrder?.id === order.id && (
                      <div className="mt-6 pt-6 border-t border-gray-200">
                        <h5 className="text-lg font-semibold text-gray-900 mb-4">
                          Complete Order Details
                        </h5>
                        <div className="space-y-4">
                          {order.items.map((item, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg"
                            >
                              <div className="flex items-center space-x-4">
                                <div className="w-16 h-16 flex-shrink-0">
                                  {item.image ? (
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className="w-full h-full object-cover rounded-lg"
                                      onError={(e) => {
                                        e.target.src =
                                          "https://via.placeholder.com/64x64?text=No+Image";
                                      }}
                                    />
                                  ) : (
                                    <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                                      <FiPackage
                                        className="text-gray-400"
                                        size={20}
                                      />
                                    </div>
                                  )}
                                </div>
                                <div>
                                  <h6 className="font-semibold text-gray-900">
                                    {item.name}
                                  </h6>
                                  <p className="text-sm text-gray-600">
                                    ${item.price.toFixed(2)} × {item.quantity}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-lg font-bold text-gray-900">
                                  ${(item.price * item.quantity).toFixed(2)}
                                </p>
                              </div>
                            </div>
                          ))}

                          {/* Order Summary */}
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="flex justify-between items-center pt-4 border-t border-gray-200">
                              <span className="text-xl font-bold text-gray-900">
                                Order Total:
                              </span>
                              <span className="text-2xl font-bold text-green-600">
                                ${parseFloat(order.totalAmount).toFixed(2)}
                              </span>
                            </div>
                          </div>

                          {/* Payment Method */}
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <FiCreditCard size={16} />
                            <span>Payment processed securely</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Return/Refund Modal */}
      {showReturnModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-900">
                  Request{" "}
                  {returnRequest.type === "return" ? "Return" : "Refund"}
                </h3>
                <button
                  onClick={() => setShowReturnModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX size={24} />
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Reason Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for {returnRequest.type} *
                </label>
                <select
                  value={returnRequest.reason}
                  onChange={(e) =>
                    setReturnRequest({
                      ...returnRequest,
                      reason: e.target.value,
                    })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select a reason</option>
                  {returnReasons.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Details *
                </label>
                <textarea
                  value={returnRequest.description}
                  onChange={(e) =>
                    setReturnRequest({
                      ...returnRequest,
                      description: e.target.value,
                    })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="4"
                  placeholder="Please provide additional details about your request..."
                />
              </div>

              {/* Items Selection */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  Select Items to {returnRequest.type}
                </label>
                <div className="space-y-3">
                  {returnRequest.items.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center space-x-3 p-3 border border-gray-200 rounded-lg"
                    >
                      <input
                        type="checkbox"
                        checked={item.selected}
                        onChange={(e) => {
                          const updatedItems = [...returnRequest.items];
                          updatedItems[index].selected = e.target.checked;
                          setReturnRequest({
                            ...returnRequest,
                            items: updatedItems,
                          });
                        }}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <div className="w-12 h-12 flex-shrink-0">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                            <FiPackage className="text-gray-400" size={16} />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{item.name}</p>
                        <p className="text-sm text-gray-600">
                          ${item.price} × {item.quantity} = $
                          {(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Amount */}
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-700">
                    Total {returnRequest.type} amount:
                  </span>
                  <span className="text-xl font-bold text-blue-600">
                    $
                    {returnRequest.items
                      .filter((item) => item.selected)
                      .reduce(
                        (sum, item) => sum + item.price * item.quantity,
                        0
                      )
                      .toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowReturnModal(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={submitReturnRequest}
                  disabled={submittingReturn}
                  className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {submittingReturn ? (
                    <ClipLoader size={16} color="white" />
                  ) : (
                    <>
                      <FiSend size={16} />
                      <span>Submit Request</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
