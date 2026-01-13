import React, { useState, useEffect } from "react";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiMapPin,
  FiCalendar,
  FiSearch,
  FiFilter,
  FiUsers,
  FiShoppingBag,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    fetchUsers();
    fetchOrders();
  }, []);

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

  const fetchOrders = async () => {
    try {
      const ordersCollection = collection(db, "orders");
      const ordersSnapshot = await getDocs(ordersCollection);
      const ordersList = ordersSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setOrders(ordersList);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching orders:", error);
      setLoading(false);
    }
  };

  const getUserOrderCount = (userEmail) => {
    return orders.filter((order) => order.userEmail === userEmail).length;
  };

  const getUserTotalSpent = (userEmail) => {
    return orders
      .filter((order) => order.userEmail === userEmail)
      .reduce((total, order) => total + parseFloat(order.totalAmount || 0), 0);
  };

  const getLastOrderDate = (userEmail) => {
    const userOrders = orders
      .filter((order) => order.userEmail === userEmail)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    return userOrders.length > 0 ? new Date(userOrders[0].createdAt) : null;
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.displayName?.toLowerCase().includes(searchTerm.toLowerCase());

    if (filterStatus === "all") return matchesSearch;
    if (filterStatus === "active")
      return matchesSearch && getUserOrderCount(user.email) > 0;
    if (filterStatus === "inactive")
      return matchesSearch && getUserOrderCount(user.email) === 0;

    return matchesSearch;
  });

  const getUserStats = () => {
    const totalUsers = users.length;
    const activeUsers = users.filter(
      (user) => getUserOrderCount(user.email) > 0
    ).length;
    const inactiveUsers = totalUsers - activeUsers;

    return { totalUsers, activeUsers, inactiveUsers };
  };

  const stats = getUserStats();

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          User Management
        </h2>
        <p className="text-gray-600">
          Manage your customer base and analyze user behavior
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Users</p>
              <p className="text-3xl font-bold">{stats.totalUsers}</p>
            </div>
            <FiUsers size={32} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Active Users</p>
              <p className="text-3xl font-bold">{stats.activeUsers}</p>
            </div>
            <FiShoppingBag size={32} className="text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">
                Inactive Users
              </p>
              <p className="text-3xl font-bold">{stats.inactiveUsers}</p>
            </div>
            <FiUser size={32} className="text-orange-200" />
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <FiSearch
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="relative">
              <FiFilter
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">All Users</option>
                <option value="active">Active Users</option>
                <option value="inactive">Inactive Users</option>
              </select>
            </div>
          </div>

          <div className="text-sm text-gray-600">
            Showing {filteredUsers.length} of {users.length} users
          </div>
        </div>
      </div>

      {/* Users List */}
      {filteredUsers.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
          <FiUsers size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Users Found
          </h3>
          <p className="text-gray-500">
            No users match your current search criteria
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredUsers.map((user) => {
            const orderCount = getUserOrderCount(user.email);
            const totalSpent = getUserTotalSpent(user.email);
            const lastOrder = getLastOrderDate(user.email);

            return (
              <div
                key={user.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer"
                onClick={() =>
                  setSelectedUser(selectedUser?.id === user.id ? null : user)
                }
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <FiUser className="text-white" size={20} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900">
                          {user.displayName || "No Name"}
                        </h3>
                        <p className="text-gray-600 flex items-center">
                          <FiMail size={14} className="mr-1" />
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          orderCount > 0
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {orderCount > 0 ? "Active" : "Inactive"}
                      </span>
                    </div>
                  </div>

                  {/* User Stats */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <p className="text-2xl font-bold text-blue-600">
                        {orderCount}
                      </p>
                      <p className="text-xs text-blue-500 font-medium">
                        Orders
                      </p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">
                        ${totalSpent.toFixed(0)}
                      </p>
                      <p className="text-xs text-green-500 font-medium">
                        Total Spent
                      </p>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <p className="text-sm font-bold text-purple-600">
                        {lastOrder ? lastOrder.toLocaleDateString() : "Never"}
                      </p>
                      <p className="text-xs text-purple-500 font-medium">
                        Last Order
                      </p>
                    </div>
                  </div>

                  {/* Expandable User Details */}
                  {selectedUser?.id === user.id && (
                    <div className="border-t border-gray-200 pt-4 mt-4 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {user.phone && (
                          <div className="flex items-center space-x-2">
                            <FiPhone size={16} className="text-gray-400" />
                            <span className="text-sm text-gray-700">
                              {user.phone}
                            </span>
                          </div>
                        )}

                        {user.city && (
                          <div className="flex items-center space-x-2">
                            <FiMapPin size={16} className="text-gray-400" />
                            <span className="text-sm text-gray-700">
                              {user.city}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center space-x-2">
                          <FiCalendar size={16} className="text-gray-400" />
                          <span className="text-sm text-gray-700">
                            Joined:{" "}
                            {new Date(user.createdAt).toLocaleDateString()}
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <FiUser size={16} className="text-gray-400" />
                          <span className="text-sm text-gray-700">
                            ID: {user.uid || user.id}
                          </span>
                        </div>
                      </div>

                      {user.address && (
                        <div className="mt-3">
                          <p className="text-sm font-medium text-gray-700 mb-1">
                            Address:
                          </p>
                          <p className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                            {user.address}
                            {user.zipCode && `, ${user.zipCode}`}
                          </p>
                        </div>
                      )}

                      {/* User Activity */}
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-medium text-gray-700 mb-2">
                          Activity Summary:
                        </p>
                        <div className="text-sm text-gray-600">
                          {orderCount > 0 ? (
                            <ul className="space-y-1">
                              <li>• {orderCount} total orders placed</li>
                              <li>• ${totalSpent.toFixed(2)} total spent</li>
                              <li>
                                • Average order value: $
                                {(totalSpent / orderCount).toFixed(2)}
                              </li>
                              <li>
                                • Last activity:{" "}
                                {lastOrder?.toLocaleDateString()}
                              </li>
                            </ul>
                          ) : (
                            <p>No order history available</p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserManagement;
