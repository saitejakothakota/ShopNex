import React, { useState, useEffect } from "react";
import {
  FiGift,
  FiUsers,
  FiCopy,
  FiCheck,
  FiX,
  FiCalendar,
  FiPercent,
  FiSearch,
  FiFilter,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
} from "react-icons/fi";
import { toast } from "react-toastify";
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  where,
} from "firebase/firestore";
import { db } from "../firebase";

const PromoCodeManagement = () => {
  const [promoCodes, setPromoCodes] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPromoCode, setNewPromoCode] = useState({
    code: "",
    discount: "",
    description: "",
    expiresAt: "",
    userId: "",
  });
  const [copiedCode, setCopiedCode] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [conditions, setConditions] = useState({
    minQuantity: false,
    minTotal: false,
  });
  const [minQuantity, setMinQuantity] = useState(2);
  const [minTotal, setMinTotal] = useState(200);
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    try {
      const ordersSnapshot = await getDocs(collection(db, "orders"));
      const allOrders = ordersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setOrders(allOrders);
    } catch (error) {
      console.error("Error fetching orders:", error);
    }
  };

  // Call this inside your useEffect
  useEffect(() => {
    fetchPromoCodes();
    fetchUsers();
    fetchOrders(); // fetch all orders
    const fetchCategories = async () => {
      const productsSnapshot = await getDocs(collection(db, "products"));
      const categories = [...new Set(productsSnapshot.docs.map(doc => doc.data().category))];
      setAllCategories(categories);
    };
    fetchCategories();
  }, []);


  const fetchPromoCodes = async () => {
    try {
      setLoading(true);
      const promoQuery = query(
        collection(db, "user_promo_codes"),
        orderBy("createdAt", "desc")
      );
      const promoSnapshot = await getDocs(promoQuery);
      const promoList = promoSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setPromoCodes(promoList);
    } catch (error) {
      console.error("Error fetching promo codes:", error);
      toast.error("Failed to fetch promo codes");
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const usersCollection = collection(db, "users");
      const usersSnapshot = await getDocs(usersCollection);
      const usersList = usersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setUsers(usersList);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const generateRandomCode = () => {
    const prefixes = ["SAVE", "DEAL", "GIFT", "LUCKY", "VIP", "SUPER"];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const randomSuffix = Math.random().toString(36).substr(2, 5).toUpperCase();
    return `${randomPrefix}${randomSuffix}`;
  };

  const createPromoCode = async () => {
    if (
      !newPromoCode.discount ||
      !newPromoCode.description ||
      !newPromoCode.expiresAt
    ) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (!newPromoCode.userId) {
      toast.error("Please select a user");
      return;
    }

    try {
      const promoData = {
        code: newPromoCode.code || generateRandomCode(),
        discount: parseInt(newPromoCode.discount),
        description: newPromoCode.description,
        expiresAt: new Date(newPromoCode.expiresAt).toISOString(),
        userId: newPromoCode.userId,
        used: false,
        usedAt: null,
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, "user_promo_codes"), promoData);
      toast.success("Promo code created successfully!");
      setShowCreateModal(false);
      setNewPromoCode({
        code: "",
        discount: "",
        description: "",
        expiresAt: "",
        userId: "",
      });
      fetchPromoCodes();
    } catch (error) {
      console.error("Error creating promo code:", error);
      toast.error("Failed to create promo code");
    }
  };

  const deletePromoCode = async (promoId) => {
    if (window.confirm("Are you sure you want to delete this promo code?")) {
      try {
        await deleteDoc(doc(db, "user_promo_codes", promoId));
        toast.success("Promo code deleted successfully!");
        fetchPromoCodes();
      } catch (error) {
        console.error("Error deleting promo code:", error);
        toast.error("Failed to delete promo code");
      }
    }
  };

  const copyToClipboard = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      toast.success("Promo code copied to clipboard!");
      setTimeout(() => setCopiedCode(""), 2000);
    } catch (error) {
      toast.error("Failed to copy to clipboard");
    }
  };

  const getUserEmail = (userId) => {
    const user = users.find((u) => u.uid === userId);
    return user ? user.email : "Unknown User";
  };

  const filteredPromoCodes = promoCodes.filter((promo) => {
    const matchesSearch =
      promo.code?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      promo.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      getUserEmail(promo.userId)
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "used" && promo.used) ||
      (statusFilter === "unused" && !promo.used) ||
      (statusFilter === "expired" && new Date(promo.expiresAt) < new Date());

    return matchesSearch && matchesStatus;
  });

  const getStats = () => {
    const total = promoCodes.length;
    const used = promoCodes.filter((p) => p.used).length;
    const unused = promoCodes.filter((p) => !p.used).length;
    const expired = promoCodes.filter(
      (p) => new Date(p.expiresAt) < new Date()
    ).length;

    return { total, used, unused, expired };
  };

  const stats = getStats();

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  const getEligibleUsers = async ({
    users,
    orders,
    selectedCategories,
    minQuantity = 1,
    minTotal = 100,
  }) => {
    // Fetch all products to map category
    const productsSnapshot = await getDocs(collection(db, "products"));
    const productMap = {};
    productsSnapshot.forEach(doc => {
      const data = doc.data();
      productMap[doc.id] = data;
    });

    const selectedCatsLower = selectedCategories.map(c => c.toLowerCase());
    const eligibleUsers = [];

    users.forEach(user => {
      const userOrders = orders.filter(order => order.userEmail === user.email);

      let totalQuantity = 0;
      let totalSpent = 0;

      userOrders.forEach(order => {
        order.items.forEach(item => {
          const productCategory = productMap[item.id]?.category;
          if (productCategory && selectedCatsLower.includes(productCategory.toLowerCase())) {
            totalQuantity += item.quantity;
            totalSpent += item.price * item.quantity;
          }
        });
      });

      console.log(`Checking user: ${user.email}`);
      console.log("Total quantity:", totalQuantity, "Total spent:", totalSpent);

      if (totalQuantity >= minQuantity && totalSpent >= minTotal) {
        eligibleUsers.push(user);
        console.log("User qualifies: true");
      } else {
        console.log("User qualifies: false");
      }
    });

    console.log("Eligible users:", eligibleUsers);
    return eligibleUsers;
  };


  const createCategoryPromoCode = async () => {
    if (selectedCategories.length === 0 && !conditions.minQuantity && !conditions.minTotal) {
      toast.error("Select at least one category or condition");
      return;
    }

    const eligibleUsers = await getEligibleUsers({
      users,
      orders,
      selectedCategories,
      minQuantity: conditions.minQuantity ? minQuantity : 0,
      minTotal: conditions.minTotal ? minTotal : 0,
    });

    if (eligibleUsers.length === 0) {
      toast.info("No users meet the selected criteria");
      return;
    }

    await Promise.all(
      eligibleUsers.map(user =>
        addDoc(collection(db, "user_promo_codes"), {
          code: generateRandomCode(),
          discount: parseInt(newPromoCode.discount),
          description: newPromoCode.description,
          expiresAt: new Date(newPromoCode.expiresAt).toISOString(),
          userId: user.uid,
          used: false,
          createdAt: new Date().toISOString(),
        })
      )
    );

    toast.success(`${eligibleUsers.length} promo codes created successfully!`);
    setShowCreateModal(false);
    fetchPromoCodes();
  };

  const handleCreatePromoCode = async () => {
    if (selectedCategories.length > 0 || conditions.minQuantity || conditions.minTotal) {
      await createCategoryPromoCode();
    } else {
      await createPromoCode(); // fallback to normal promo code
    }
  };


  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">
            Promo Code Management
          </h2>
          <p className="text-gray-600 mt-2">
            Create and manage user promo codes
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl flex items-center space-x-2 hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg"
        >
          <FiPlus size={20} />
          <span>Create Promo Code</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Total Codes</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <FiGift size={32} className="text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Used</p>
              <p className="text-3xl font-bold">{stats.used}</p>
            </div>
            <FiCheck size={32} className="text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Available</p>
              <p className="text-3xl font-bold">{stats.unused}</p>
            </div>
            <FiPercent size={32} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-medium">Expired</p>
              <p className="text-3xl font-bold">{stats.expired}</p>
            </div>
            <FiX size={32} className="text-red-200" />
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <FiSearch
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search promo codes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="unused">Unused</option>
              <option value="used">Used</option>
              <option value="expired">Expired</option>
            </select>
          </div>

          <div className="text-sm text-gray-600">
            Showing {filteredPromoCodes.length} of {promoCodes.length} codes
          </div>
        </div>
      </div>

      {/* Promo Codes List */}
      {filteredPromoCodes.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
          <FiGift size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Promo Codes Found
          </h3>
          <p className="text-gray-500">
            Create your first promo code to get started
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredPromoCodes.map((promo) => (
            <div
              key={promo.id}
              className={`rounded-xl p-6 border-2 transition-all duration-300 ${promo.used
                ? "bg-gray-50 border-gray-200"
                : new Date(promo.expiresAt) < new Date()
                  ? "bg-red-50 border-red-200"
                  : "bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200 hover:shadow-lg"
                }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center ${promo.used
                      ? "bg-gray-400"
                      : "bg-gradient-to-r from-purple-500 to-pink-500"
                      }`}
                  >
                    <FiGift className="text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">
                      {promo.discount}% OFF
                    </h3>
                    <p className="text-gray-600 text-sm">{promo.description}</p>
                  </div>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => copyToClipboard(promo.code)}
                    className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                  >
                    {copiedCode === promo.code ? (
                      <FiCheck size={16} />
                    ) : (
                      <FiCopy size={16} />
                    )}
                  </button>
                  <button
                    onClick={() => deletePromoCode(promo.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>

              {/* Code Display */}
              <div className="bg-white border-2 border-dashed border-purple-300 rounded-lg p-4 mb-4">
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                  Promo Code
                </p>
                <p className="text-xl font-mono font-bold text-gray-900">
                  {promo.code}
                </p>
              </div>

              {/* Details */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">User:</span>
                  <span className="font-medium">
                    {getUserEmail(promo.userId)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span
                    className={`font-medium ${promo.used
                      ? "text-gray-600"
                      : new Date(promo.expiresAt) < new Date()
                        ? "text-red-600"
                        : "text-green-600"
                      }`}
                  >
                    {promo.used
                      ? "Used"
                      : new Date(promo.expiresAt) < new Date()
                        ? "Expired"
                        : "Available"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Expires:</span>
                  <span className="font-medium">
                    {new Date(promo.expiresAt).toLocaleDateString()}
                  </span>
                </div>
                {promo.used && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Used on:</span>
                    <span className="font-medium">
                      {new Date(promo.usedAt).toLocaleDateString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Promo Code Modal */}
      {/* Create Promo Code Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-gray-200 flex-shrink-0">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-gray-900">
                  Create New Promo Code
                </h3>
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX size={24} />
                </button>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 space-y-4 overflow-y-auto">
              {/* Promo Code Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Promo Code (optional)
                </label>
                <input
                  type="text"
                  value={newPromoCode.code}
                  onChange={(e) =>
                    setNewPromoCode({
                      ...newPromoCode,
                      code: e.target.value.toUpperCase(),
                    })
                  }
                  placeholder="Leave empty for auto-generation"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              {/* Discount */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Discount Percentage *
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={newPromoCode.discount}
                  onChange={(e) =>
                    setNewPromoCode({
                      ...newPromoCode,
                      discount: e.target.value,
                    })
                  }
                  placeholder="e.g., 20"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <input
                  type="text"
                  value={newPromoCode.description}
                  onChange={(e) =>
                    setNewPromoCode({
                      ...newPromoCode,
                      description: e.target.value,
                    })
                  }
                  placeholder="e.g., Special discount for loyal customers"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              {/* Expiry Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Expires At *
                </label>
                <input
                  type="date"
                  value={newPromoCode.expiresAt}
                  onChange={(e) =>
                    setNewPromoCode({
                      ...newPromoCode,
                      expiresAt: e.target.value,
                    })
                  }
                  min={new Date().toISOString().split("T")[0]}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              {/* Category Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select a Category
                </label>
                <select
                  multiple
                  value={selectedCategories}
                  onChange={(e) =>
                    setSelectedCategories([...e.target.selectedOptions].map(o => o.value))
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  {allCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Select conditions to apply promo codes*/}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Promo code conditions to apply for users.
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={conditions.minQuantity}
                    onChange={() => setConditions({ ...conditions, minQuantity: !conditions.minQuantity })}
                  />
                  <span>Minimum ordered items</span>
                  {conditions.minQuantity && (
                    <input
                      type="number"
                      value={minQuantity}
                      onChange={(e) => setMinQuantity(parseInt(e.target.value))}
                      className="ml-2 w-16 border rounded px-1"
                    />
                  )}
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={conditions.minTotal}
                    onChange={() => setConditions({ ...conditions, minTotal: !conditions.minTotal })}
                  />
                  <span>Minimum total spent</span>
                  {conditions.minTotal && (
                    <input
                      type="number"
                      value={minTotal}
                      onChange={(e) => setMinTotal(parseFloat(e.target.value))}
                      className="ml-2 w-20 border rounded px-1"
                    />
                  )}
                </label>
              </div>
              {/* Category & Conditions (if you add these) */}
              {/* Wrap them here as well so modal scrolls if content is too long */}
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-gray-200 flex space-x-3 flex-shrink-0">
              <button
                onClick={() => setShowCreateModal(false)}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePromoCode}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-colors"
              >
                Create Code
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PromoCodeManagement;
