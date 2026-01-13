import React, { useState, useEffect } from "react";
import {
  FiShoppingBag,
  FiUsers,
  FiPackage,
  FiTrendingUp,
  FiLogOut,
  FiMenu,
  FiX,
  FiRefreshCw,
  FiGift,
  FiMessageCircle,
  FiTag,
  FiBell,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { auth, signOut } from "../firebase";
import ProductManagement from "./ProductManagement";
import UserManagement from "./UserManagement";
import OrderManagement from "./OrderManagement";
import ReturnRefundManagement from "./ReturnRefundManagement";
import PromoCodeManagement from "./PromoCodeManagement";
import SaleManagement from "./SaleManagement";
import ContactManagement from "./ContactManagement";
import NotificationsManagement from "./NotificationsManagement";
import { collection, getDocs} from "firebase/firestore";
import { db } from "../firebase";



const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
      fetchUsers();
      fetchOrders();
    }, []);

  const fetchOrders = async () => {
      try {
        setLoading(true);
        const ordersCollection = collection(db, "orders");
        const ordersSnapshot = await getDocs(ordersCollection);
        const ordersList = ordersSnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        // Sort by creation date (newest first)
        ordersList.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setOrders(ordersList);
      } catch (error) {
        console.error("Error fetching orders:", error);
        toast.error("Failed to fetch orders");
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
        toast.error("Failed to fetch users");
      }
    };

    const getUserOrderCount = (userEmail) => {
    return orders.filter((order) => order.userEmail === userEmail).length;
  };

  const getUserStats = () => {
    const totalUsers = users.length;
    const activeUsers = users.filter(
      (user) => getUserOrderCount(user.email) > 0
    ).length;
    const inactiveUsers = totalUsers - activeUsers;

    return { totalUsers, activeUsers, inactiveUsers };
  };

  const userStat = getUserStats();


  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out successfully");
      navigate("/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  const menuItems = [
    {
      id: "overview",
      label: "Dashboard Overview",
      icon: FiTrendingUp,
      description: "View analytics and insights",
    },
    {
      id: "products",
      label: "Products",
      icon: FiPackage,
      description: "Manage product catalog",
    },
    {
      id: "notifications",
      label: "Notifications",
      icon: FiBell,
      description: "Manage system notifications and stock alerts.",
    },
    {
      id: "sales",
      label: "Sales & Offers",
      icon: FiTag,
      description: "Create and manage product sales",
    },
    {
      id: "orders",
      label: "Orders",
      icon: FiShoppingBag,
      description: "Track and manage orders",
    },
    {
      id: "returns",
      label: "Returns & Refunds",
      icon: FiRefreshCw,
      description: "Manage return and refund requests",
    },
    {
      id: "promos",
      label: "Promo Codes",
      icon: FiGift,
      description: "Create and manage promo codes",
    },
    {
      id: "contacts",
      label: "Contact Requests",
      icon: FiMessageCircle,
      description: "Manage customer inquiries",
    },
    {
      id: "users",
      label: "Users",
      icon: FiUsers,
      description: "Manage customers",
    },
  ];

  const getOrderStats = () => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce(
      (sum, order) => sum + parseFloat(order.totalAmount || 0),
      0
    );
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Orders from last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentOrders = orders.filter(
      (order) => new Date(order.createdAt) >= thirtyDaysAgo
    );

    return {
      totalOrders,
      totalRevenue,
      averageOrderValue,
      recentOrders: recentOrders.length,
    };
  };

  const stats = getOrderStats();

  const OverviewDashboard = () => (
    <div>
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Dashboard Overview
        </h2>
        <p className="text-gray-600">
          Welcome to your admin dashboard. Here's what's happening with your
          store.
        </p>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">
                Total Products
              </p>
              <p className="text-3xl font-bold">10</p>
              <p className="text-blue-100 text-xs mt-1">+10 this month</p>
            </div>
            <FiPackage size={32} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Total Orders</p>
              <p className="text-3xl font-bold">{stats.totalOrders}</p>
              <p className="text-green-100 text-xs mt-1">+{stats.totalOrders} this month</p>
            </div>
            <FiShoppingBag size={32} className="text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Total Users</p>
              <p className="text-3xl font-bold">{userStat.totalUsers}</p>
              <p className="text-purple-100 text-xs mt-1">+{userStat.totalUsers} this month</p>
            </div>
            <FiUsers size={32} className="text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white transform hover:scale-105 transition-transform duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Revenue</p>
              <p className="text-3xl font-bold">${stats.totalRevenue.toFixed(0)}</p>
              <p className="text-orange-100 text-xs mt-1">+${stats.totalRevenue.toFixed(0)} this month</p>
            </div>
            <FiTrendingUp size={32} className="text-orange-200" />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="space-y-4">
            <button
              onClick={() => setActiveTab("products")}
              className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group"
            >
              <div className="flex items-center space-x-3">
                <FiPackage
                  className="text-blue-600 group-hover:text-blue-700"
                  size={20}
                />
                <div>
                  <p className="font-medium text-gray-900">Add New Product</p>
                  <p className="text-sm text-gray-600">
                    Create a new product listing
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("sales")}
              className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all duration-200 group"
            >
              <div className="flex items-center space-x-3">
                <FiTag
                  className="text-green-600 group-hover:text-green-700"
                  size={20}
                />
                <div>
                  <p className="font-medium text-gray-900">Create Sale</p>
                  <p className="text-sm text-gray-600">
                    Set up discounts for products
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("orders")}
              className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 group"
            >
              <div className="flex items-center space-x-3">
                <FiShoppingBag
                  className="text-purple-600 group-hover:text-purple-700"
                  size={20}
                />
                <div>
                  <p className="font-medium text-gray-900">
                    View Recent Orders
                  </p>
                  <p className="text-sm text-gray-600">
                    Check latest customer orders
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("returns")}
              className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 group"
            >
              <div className="flex items-center space-x-3">
                <FiRefreshCw
                  className="text-orange-600 group-hover:text-orange-700"
                  size={20}
                />
                <div>
                  <p className="font-medium text-gray-900">
                    Manage Returns & Refunds
                  </p>
                  <p className="text-sm text-gray-600">
                    Process customer return requests
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("promos")}
              className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-pink-300 hover:bg-pink-50 transition-all duration-200 group"
            >
              <div className="flex items-center space-x-3">
                <FiGift
                  className="text-pink-600 group-hover:text-pink-700"
                  size={20}
                />
                <div>
                  <p className="font-medium text-gray-900">
                    Manage Promo Codes
                  </p>
                  <p className="text-sm text-gray-600">
                    Create discount codes for customers
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => setActiveTab("users")}
              className="w-full text-left p-4 rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all duration-200 group"
            >
              <div className="flex items-center space-x-3">
                <FiUsers
                  className="text-indigo-600 group-hover:text-indigo-700"
                  size={20}
                />
                <div>
                  <p className="font-medium text-gray-900">Manage Users</p>
                  <p className="text-sm text-gray-600">
                    View customer information
                  </p>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">
            Recent Activity
          </h3>
          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <FiPackage size={16} className="text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">
                  No recent activity
                </p>
                <p className="text-xs text-gray-600">
                  Start by adding some products or creating sales
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Welcome Message */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
        <h3 className="text-2xl font-bold mb-4">Welcome to ShopNex Admin!</h3>
        <p className="text-blue-100 mb-6">
          Get started by adding your first products, creating sales, managing
          orders, and tracking your business growth. Use the navigation menu to
          explore all the powerful features available to you.
        </p>
        <div className="flex flex-wrap gap-4">
          <button
            onClick={() => setActiveTab("products")}
            className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-blue-50 transition-colors"
          >
            Add Your First Product
          </button>
          <button
            onClick={() => setActiveTab("sales")}
            className="bg-blue-500 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-400 transition-colors border border-blue-400"
          >
            Create Your First Sale
          </button>
        </div>
      </div>
    </div>
  );

  const renderActiveComponent = () => {
    switch (activeTab) {
      case "products":
        return <ProductManagement />;
      case "notifications":
        return <NotificationsManagement />;
      case "sales":
        return <SaleManagement />;
      case "orders":
        return <OrderManagement />;
      case "returns":
        return <ReturnRefundManagement />;
      case "promos":
        return <PromoCodeManagement />;
      case "contacts":
        return <ContactManagement />;
      case "users":
        return <UserManagement />;
      default:
        return <OverviewDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-white shadow-lg transition-all duration-300 flex-shrink-0 flex flex-col h-screen`}
      >
        <div className="p-6 flex-shrink-0">
          {/* Logo */}
          <div className="flex items-center space-x-3 mb-8">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="text-xl font-bold text-gray-900">ShopNex</h1>
                <p className="text-sm text-gray-600">Admin Panel</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation - Scrollable */}
        <div className="flex-1 overflow-y-auto px-6 pb-4">
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? "bg-blue-50 text-blue-600 border-r-2 border-blue-600"
                      : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                  title={!sidebarOpen ? item.label : ""}
                >
                  <Icon
                    size={20}
                    className={isActive ? "text-blue-600" : "text-gray-400"}
                  />
                  {sidebarOpen && (
                    <div className="text-left">
                      <p className="font-medium">{item.label}</p>
                      {!isActive && (
                        <p className="text-xs text-gray-500">
                          {item.description}
                        </p>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer - Fixed Logout Button */}
        <div className="flex-shrink-0 p-6 border-t border-gray-200 bg-white">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center space-x-3 px-4 py-3 text-red-600 rounded-lg transition-colors hover:bg-red-50 ${
              !sidebarOpen ? "justify-center" : ""
            }`}
            title={!sidebarOpen ? "Logout" : ""}
          >
            <FiLogOut size={20} />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                {sidebarOpen ? <FiX size={20} /> : <FiMenu size={20} />}
              </button>

              <div>
                <h2 className="text-xl font-semibold text-gray-900 capitalize">
                  {activeTab === "overview"
                    ? "Dashboard"
                    : activeTab === "sales"
                    ? "Sales & Offers"
                    : activeTab}
                </h2>
                <p className="text-sm text-gray-600">
                  {menuItems.find((item) => item.id === activeTab)?.description}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Admin User</p>
                <p className="text-xs text-gray-600">Administrator</p>
              </div>
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <FiUsers className="text-white" size={16} />
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="flex-1 p-6 overflow-auto">
          {renderActiveComponent()}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
