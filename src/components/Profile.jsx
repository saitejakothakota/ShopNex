import React, { useEffect, useState } from "react";
import {
  query,
  where,
  getDocs,
  collection,
  db,
  auth,
  onAuthStateChanged,
  doc,
  updateDoc,
  orderBy,
} from "../firebase";
import { toast } from "react-toastify";
import jsPDF from "jspdf";
import { ClipLoader } from "react-spinners";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiEdit3,
  FiSave,
  FiX,
  FiShoppingBag,
  FiHeart,
  FiDownload,
  FiCalendar,
  FiPackage,
  FiCheckCircle,
  FiCreditCard,
  FiGift,
  FiCopy,
  FiCheck,
  FiMessageCircle, // Add this import
} from "react-icons/fi";
import Messages from "./Messages"; // Import the Messages component

const Profile = () => {
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState({
    displayName: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
  });
  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [promoCodes, setPromoCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [copiedCode, setCopiedCode] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        console.log("Logged-in user ID:", currentUser.uid); // <--- check this
        setUser(currentUser);
        await fetchUserProfile(currentUser.uid);
        await fetchOrders(currentUser.email);
        await fetchWishlist(currentUser.email);
        await fetchAdminCreatedPromoCodes(currentUser.uid);
      } else {
        setLoading(false);
        toast.error("Please login to view your profile");
      }
    });

    return () => unsubscribe();
  }, []);


  // Fetch only admin-created promo codes for this user
  const fetchAdminCreatedPromoCodes = async (userId) => {
    try {
      console.log("Fetching promo codes for UID:", userId);

      const promoQuery = query(
        collection(db, "user_promo_codes"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(promoQuery);

      const list = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));

      console.log("Promo codes fetched:", list);

      setPromoCodes(list);
    } catch (error) {
      console.error("Error fetching promo codes:", error);
      toast.error("Failed to load promo codes");
      setPromoCodes([]);
    }
  };


  const copyToClipboard = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success("Promo code copied to clipboard!");
      setTimeout(() => setCopiedCode(""), 2000);
    } catch (error) {
      // Fallback for older browsers
      const textArea = document.createElement("textarea");
      textArea.value = code;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopiedCode(code);
      toast.success("Promo code copied to clipboard!");
      setTimeout(() => setCopiedCode(""), 2000);
    }
  };

  const fetchUserProfile = async (userId) => {
    try {
      const userQuery = query(
        collection(db, "users"),
        where("uid", "==", userId)
      );
      const querySnapshot = await getDocs(userQuery);

      if (!querySnapshot.empty) {
        const userData = querySnapshot.docs[0].data();
        setUserProfile({
          displayName: userData.displayName || "",
          phone: userData.phone || "",
          address: userData.address || "",
          city: userData.city || "",
          zipCode: userData.zipCode || "",
        });
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
  };

  const fetchOrders = async (userEmail) => {
    try {
      const ordersQuery = query(
        collection(db, "orders"),
        where("userEmail", "==", userEmail)
      );
      const querySnapshot = await getDocs(ordersQuery);
      const fetchedOrders = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setOrders(
        fetchedOrders.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )
      );
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  const fetchWishlist = async (userEmail) => {
    try {
      const wishlistQuery = query(
        collection(db, "wishlist"),
        where("userEmail", "==", userEmail)
      );
      const querySnapshot = await getDocs(wishlistQuery);
      const fetchedWishlist = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setWishlist(fetchedWishlist);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setIsSaving(true);
    try {
      const userQuery = query(
        collection(db, "users"),
        where("uid", "==", user.uid)
      );
      const querySnapshot = await getDocs(userQuery);

      if (!querySnapshot.empty) {
        const userDocRef = doc(db, "users", querySnapshot.docs[0].id);
        await updateDoc(userDocRef, {
          ...userProfile,
          updatedAt: new Date().toISOString(),
        });
        toast.success("Profile updated successfully!");
        setIsEditing(false);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast.error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const generateInvoice = (order) => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    // Colors
    const primaryColor = [59, 130, 246]; // Blue
    const secondaryColor = [107, 114, 128]; // Gray
    const darkColor = [17, 24, 39]; // Dark gray

    // Header Background
    doc.setFillColor(...primaryColor);
    doc.rect(0, 0, pageWidth, 50, "F");

    // Company Logo/Name
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(28);
    doc.setFont("helvetica", "bold");
    doc.text("ShopNex", 20, 30);

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("Your Premium Shopping Destination", 20, 40);

    // Invoice Title
    doc.setTextColor(...darkColor);
    doc.setFontSize(24);
    doc.setFont("helvetica", "bold");
    doc.text("INVOICE", pageWidth - 80, 30);

    // Order Information Box
    doc.setFillColor(248, 250, 252);
    doc.rect(20, 60, pageWidth - 40, 40, "F");
    doc.setDrawColor(226, 232, 240);
    doc.rect(20, 60, pageWidth - 40, 40, "S");

    // Order Details
    doc.setTextColor(...darkColor);
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("Order Details", 30, 75);

    doc.setFont("helvetica", "normal");
    doc.text(`Order ID: #${order.id.slice(-8).toUpperCase()}`, 30, 85);
    doc.text(
      `Date: ${new Date(order.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })}`,
      30,
      93
    );

    // Customer Information
    doc.text("Customer:", pageWidth - 120, 75);
    doc.text(user?.email || "N/A", pageWidth - 120, 85);
    doc.text(
      `Status: ${(order.status || "Completed").toUpperCase()}`,
      pageWidth - 120,
      93
    );

    // Items Table Header
    let yOffset = 120;
    doc.setFillColor(...primaryColor);
    doc.rect(20, yOffset, pageWidth - 40, 15, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("ITEM", 30, yOffset + 10);
    doc.text("QTY", pageWidth - 120, yOffset + 10);
    doc.text("PRICE", pageWidth - 80, yOffset + 10);
    doc.text("TOTAL", pageWidth - 40, yOffset + 10);

    yOffset += 15;

    // Items
    doc.setTextColor(...darkColor);
    doc.setFont("helvetica", "normal");
    order.items.forEach((item, index) => {
      if (yOffset > pageHeight - 60) {
        doc.addPage();
        yOffset = 30;
      }

      // Alternating row colors
      if (index % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(20, yOffset, pageWidth - 40, 12, "F");
      }

      doc.text(
        item.name.substring(0, 30) + (item.name.length > 30 ? "..." : ""),
        30,
        yOffset + 8
      );
      doc.text(item.quantity.toString(), pageWidth - 120, yOffset + 8);
      doc.text(`$${item.price.toFixed(2)}`, pageWidth - 80, yOffset + 8);
      doc.text(
        `$${(item.price * item.quantity).toFixed(2)}`,
        pageWidth - 40,
        yOffset + 8
      );

      yOffset += 12;
    });

    // Summary Section
    yOffset += 10;
    doc.setDrawColor(...secondaryColor);
    doc.line(20, yOffset, pageWidth - 20, yOffset);
    yOffset += 15;

    // Calculate totals
    const subtotal = order.items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const tax = subtotal * 0.1; // Assuming 10% tax
    const total = parseFloat(order.totalAmount);

    doc.setFont("helvetica", "normal");
    doc.text("Subtotal:", pageWidth - 80, yOffset);
    doc.text(`$${subtotal.toFixed(2)}`, pageWidth - 40, yOffset);
    yOffset += 10;

    doc.text("Tax (10%):", pageWidth - 80, yOffset);
    doc.text(`$${tax.toFixed(2)}`, pageWidth - 40, yOffset);
    yOffset += 10;

    // Total with background
    doc.setFillColor(34, 197, 94);
    doc.rect(pageWidth - 90, yOffset - 5, 70, 15, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.text("TOTAL:", pageWidth - 80, yOffset + 5);
    doc.text(`$${total.toFixed(2)}`, pageWidth - 40, yOffset + 5);

    // Footer
    yOffset = pageHeight - 40;
    doc.setTextColor(...secondaryColor);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text("Thank you for shopping with ShopNex!", pageWidth / 2, yOffset, {
      align: "center",
    });
    doc.text(
      "For support, visit shopnex.com or email support@shopnex.com",
      pageWidth / 2,
      yOffset + 10,
      { align: "center" }
    );

    // Add a subtle watermark
    doc.setTextColor(240, 240, 240);
    doc.setFontSize(60);
    doc.setFont("helvetica", "bold");
    doc.text("ShopNex", pageWidth / 2, pageHeight / 2, {
      align: "center",
      angle: 45,
    });

    doc.save(`ShopNex_Invoice_${order.id.slice(-8).toUpperCase()}.pdf`);
  };

  const removeFromWishlist = async (productId) => {
    try {
      const wishlistQuery = query(
        collection(db, "wishlist"),
        where("userEmail", "==", user.email),
        where("productId", "==", productId)
      );
      const querySnapshot = await getDocs(wishlistQuery);

      if (!querySnapshot.empty) {
        const wishlistDocRef = doc(db, "wishlist", querySnapshot.docs[0].id);
        await updateDoc(wishlistDocRef, { isActive: false });
        await fetchWishlist(user.email);
        toast.success("Removed from wishlist");
      }
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      toast.error("Failed to remove from wishlist");
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <div className="bg-white rounded-2xl shadow-lg p-12">
              <FiUser size={64} className="mx-auto text-gray-400 mb-6" />
              <h1 className="text-3xl font-bold text-gray-900 mb-4">Profile</h1>
              <p className="text-lg text-gray-600 mb-8">
                Please login to view your profile.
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-6">
          <div className="flex justify-center items-center h-64">
            <ClipLoader size={50} color={"#3B82F6"} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-12">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <FiUser className="text-white text-2xl" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {userProfile.displayName || "User Profile"}
                </h1>
                <p className="text-gray-600">{user.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="flex border-b overflow-x-auto">
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-6 py-4 font-medium whitespace-nowrap ${activeTab === "profile"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
                }`}
            >
              <FiUser className="inline mr-2" />
              Profile Information
            </button>
            <button
              onClick={() => setActiveTab("wishlist")}
              className={`px-6 py-4 font-medium whitespace-nowrap ${activeTab === "wishlist"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
                }`}
            >
              <FiHeart className="inline mr-2" />
              Wishlist (
              {wishlist.filter((item) => item.isActive !== false).length})
            </button>
            <button
              onClick={() => setActiveTab("promo")}
              className={`px-6 py-4 font-medium whitespace-nowrap ${activeTab === "promo"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
                }`}
            >
              <FiGift className="inline mr-2" />
              Promo Codes ({promoCodes.filter((code) => !code.used).length})
            </button>
            <button
              onClick={() => setActiveTab("messages")}
              className={`px-6 py-4 font-medium whitespace-nowrap ${activeTab === "messages"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
                }`}
            >
              <FiMessageCircle className="inline mr-2" />
              Messages
            </button>
          </div>
        </div>

        {/* Profile Information Tab */}
        {activeTab === "profile" && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Profile Information</h2>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-700"
                >
                  <FiEdit3 />
                  <span>Edit Profile</span>
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    <FiSave />
                    <span>{isSaving ? "Saving..." : "Save"}</span>
                  </button>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="flex items-center space-x-2 text-gray-600 hover:text-gray-700 px-4 py-2 rounded-lg border"
                  >
                    <FiX />
                    <span>Cancel</span>
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiUser className="inline mr-2" />
                  Full Name
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={userProfile.displayName}
                    onChange={(e) =>
                      setUserProfile({
                        ...userProfile,
                        displayName: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your full name"
                  />
                ) : (
                  <p className="p-3 bg-gray-50 rounded-lg">
                    {userProfile.displayName || "Not provided"}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiMail className="inline mr-2" />
                  Email Address
                </label>
                <p className="p-3 bg-gray-50 rounded-lg text-gray-600">
                  {user.email}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiPhone className="inline mr-2" />
                  Phone Number
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    value={userProfile.phone}
                    onChange={(e) =>
                      setUserProfile({ ...userProfile, phone: e.target.value })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your phone number"
                  />
                ) : (
                  <p className="p-3 bg-gray-50 rounded-lg">
                    {userProfile.phone || "Not provided"}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiMapPin className="inline mr-2" />
                  City
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={userProfile.city}
                    onChange={(e) =>
                      setUserProfile({ ...userProfile, city: e.target.value })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your city"
                  />
                ) : (
                  <p className="p-3 bg-gray-50 rounded-lg">
                    {userProfile.city || "Not provided"}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiMapPin className="inline mr-2" />
                  Address
                </label>
                {isEditing ? (
                  <textarea
                    value={userProfile.address}
                    onChange={(e) =>
                      setUserProfile({
                        ...userProfile,
                        address: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your full address"
                    rows="3"
                  />
                ) : (
                  <p className="p-3 bg-gray-50 rounded-lg">
                    {userProfile.address || "Not provided"}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  ZIP Code
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    value={userProfile.zipCode}
                    onChange={(e) =>
                      setUserProfile({
                        ...userProfile,
                        zipCode: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter your ZIP code"
                  />
                ) : (
                  <p className="p-3 bg-gray-50 rounded-lg">
                    {userProfile.zipCode || "Not provided"}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Wishlist Tab */}
        {activeTab === "wishlist" && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold mb-6">My Wishlist</h2>
            {wishlist.filter((item) => item.isActive !== false).length === 0 ? (
              <div className="text-center py-12">
                <FiHeart className="mx-auto text-gray-400 text-4xl mb-4" />
                <p className="text-gray-500">No items in your wishlist</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist
                  .filter((item) => item.isActive !== false)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="relative">
                        <img
                          src={item.productImage}
                          alt={item.productName}
                          className="w-full h-48 object-cover rounded-lg mb-3"
                        />
                        <button
                          onClick={() => removeFromWishlist(item.productId)}
                          className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors"
                        >
                          <FiX />
                        </button>
                      </div>
                      <h3 className="font-semibold text-lg mb-2">
                        {item.productName}
                      </h3>
                      <p className="text-green-600 font-bold text-xl">
                        ${item.productPrice}
                      </p>
                      <p className="text-gray-500 text-sm">
                        Added on {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Promo Codes Tab */}
        {activeTab === "promo" && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold">My Promo Codes</h2>
                <p className="text-gray-600 text-sm mt-1">
                  Exclusive discount codes created for you - use them
                  in the cart!
                </p>
              </div>
              <div className="flex items-center space-x-2 bg-green-50 text-green-700 px-3 py-2 rounded-lg">
                <FiGift size={16} />
                <span className="text-sm font-medium">
                  {
                    promoCodes.filter(
                      (code) =>
                        !code.used && new Date(code.expiresAt) > new Date()
                    ).length
                  }{" "}
                  Available
                </span>
              </div>
            </div>

            {promoCodes.length === 0 ? (
              <div className="text-center py-12">
                <FiGift className="mx-auto text-gray-400 text-4xl mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No Promo Codes Available
                </h3>
                <p className="text-gray-500 mb-4">
                  You don't have any promo codes at the moment.
                </p>
                <p className="text-sm text-gray-400">
                  Promo codes are created by our admin team and will appear here
                  when available.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {promoCodes.map((promo) => (
                  <div
                    key={promo.id}
                    className={`relative rounded-xl p-6 border-2 transition-all duration-300 ${promo.used
                      ? "bg-gray-50 border-gray-200 opacity-60"
                      : "bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 hover:border-purple-300 hover:shadow-lg"
                      }`}
                  >
                    {/* Discount Badge */}
                    <div
                      className={`absolute -top-3 -right-3 w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm ${promo.used
                        ? "bg-gray-400"
                        : "bg-gradient-to-r from-purple-500 to-pink-500"
                        }`}
                    >
                      {promo.discount}%
                    </div>

                    {/* Used Badge */}
                    {promo.used && (
                      <div className="absolute top-4 left-4 bg-gray-500 text-white px-2 py-1 rounded-full text-xs font-medium">
                        USED
                      </div>
                    )}

                    <div className="space-y-4">
                      {/* Promo Code */}
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">
                            {promo.discount}% OFF
                          </h3>
                          <p className="text-gray-600 text-sm">
                            {promo.description}
                          </p>
                        </div>
                      </div>

                      {/* Code Display */}
                      <div
                        className={`p-4 rounded-lg border-2 border-dashed ${promo.used
                          ? "border-gray-300 bg-gray-100"
                          : "border-purple-300 bg-white"
                          }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                              Promo Code
                            </p>
                            <p className="text-xl font-mono font-bold text-gray-900 tracking-wider">
                              {promo.code}
                            </p>
                          </div>
                          {!promo.used && (
                            <button
                              onClick={() => copyToClipboard(promo.code)}
                              className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                            >
                              {copiedCode === promo.code ? (
                                <>
                                  <FiCheck size={16} />
                                  <span className="text-sm">Copied!</span>
                                </>
                              ) : (
                                <>
                                  <FiCopy size={16} />
                                  <span className="text-sm">Copy</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expiry Date */}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-500">
                          {promo.used ? (
                            <>
                              Used on{" "}
                              {new Date(promo.usedAt).toLocaleDateString()}
                            </>
                          ) : (
                            <>
                              Expires:{" "}
                              {new Date(promo.expiresAt).toLocaleDateString()}
                            </>
                          )}
                        </span>
                        {!promo.used &&
                          new Date(promo.expiresAt) > new Date() && (
                            <span className="text-green-600 font-medium">
                              ✓ Available
                            </span>
                          )}
                        {!promo.used &&
                          new Date(promo.expiresAt) <= new Date() && (
                            <span className="text-red-600 font-medium">
                              ✗ Expired
                            </span>
                          )}
                      </div>

                      {/* Instructions */}
                      {!promo.used &&
                        new Date(promo.expiresAt) > new Date() && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                            <p className="text-blue-800 text-xs">
                              💡 <strong>How to use:</strong> Copy this code and
                              paste it in your cart during checkout to get{" "}
                              {promo.discount}% off on your order!
                            </p>
                          </div>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Info Section */}
            <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <FiGift className="text-white" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    About Your Promo Codes
                  </h3>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li>
                      • Promo codes are created exclusively by our admin team
                    </li>
                    <li>• Each promo code can only be used once</li>
                    <li>• Codes expire 30 days after creation</li>
                    <li>
                      • Copy the code and paste it in your cart during checkout
                    </li>
                    <li>
                      • Discounts apply to your subtotal before tax and shipping
                    </li>
                    <li>• Cannot be combined with other offers</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Messages Tab */}
        {activeTab === "messages" && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <Messages />
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
