import React, { useState, useEffect } from "react";
import {
  FiRefreshCw,
  FiDollarSign,
  FiEye,
  FiCheck,
  FiX,
  FiClock,
  FiUser,
  FiMail,
  FiCalendar,
  FiPackage,
  FiFileText,
  FiSearch,
  FiFilter,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import { toast } from "react-toastify";
import {
  collection,
  getDocs,
  getDoc,
  updateDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase";
import emailjs from "@emailjs/browser";


const ReturnRefundManagement = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [processingRequest, setProcessingRequest] = useState(null);

  useEffect(() => {
    fetchReturnRequests();
  }, []);

  const fetchReturnRequests = async () => {
    try {
      setLoading(true);
      const requestsQuery = query(
        collection(db, "return_requests"),
        orderBy("requestedAt", "desc")
      );
      const requestsSnapshot = await getDocs(requestsQuery);
      const requestsList = requestsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setRequests(requestsList);
    } catch (error) {
      console.error("Error fetching return requests:", error);
      toast.error("Failed to fetch return requests");
    } finally {
      setLoading(false);
    }
  };

  const sendReturnOrRefundInvoice = async (request) => {
    try {
      if (!request.userEmail) {
        console.error("No email found for the user.");
        return;
      }

      const templateParams = {
        email: request.userEmail, // Must match {{email}} in  template
        user_name: request.user_name || "Customer",
        order_id: request.orderId,
        return_id: request.id,
        request_type: request.type,
        orders: request.items.map((item) => ({
          image_url: item.image,
          name: item.name,
          units: item.quantity,
          price: item.price.toFixed(2),
        })),
        approved_date: new Date().toLocaleString(),
        refund_method: "Bank Transfer",
        refund_amount: request.totalAmount?.toFixed(2) || "N/A",
        refund_total: request.totalAmount?.toFixed(2) || "N/A",
        status_text:
          request.type === "refund"
            ? "Your refund has been processed and the amount has been credited."
            : "Your return request has been approved.",
      };

      await emailjs.send(
        "service_uwr93lo",
        "template_x7umthv",
        templateParams,
        "1N9iZaO3UrwejSg0X"
      );

      console.log("Invoice email sent successfully!");
    } catch (error) {
      console.error("EmailJS error:", error);
    }
  };

  const updateRequestStatus = async (requestId, newStatus, orderId = null) => {
    try {
      setProcessingRequest(requestId);

      const requestRef = doc(db, "return_requests", requestId);
      await updateDoc(requestRef, {
        status: newStatus,
        processedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

      const updatedRequest = requests.find((r) => r.id === requestId);

      // Update ORDER status
      if (orderId) {
        const orderRef = doc(db, "orders", orderId);
        let orderStatus;

        if (newStatus === "approved") {
          orderStatus =
            updatedRequest.type === "return"
              ? "return_approved"
              : "refund_processed";
        } else if (newStatus === "rejected") {
          orderStatus =
            updatedRequest.type === "return"
              ? "return_rejected"
              : "refund_rejected";
        }

        await updateDoc(orderRef, {
          status: orderStatus,
          updatedAt: new Date().toISOString(),
        });

        // Send Email Invoice ONLY when approved
        if (newStatus === "approved") {
          await sendReturnOrRefundInvoice(updatedRequest);
        }
      }

      toast.success(`Request ${newStatus} successfully`);
      fetchReturnRequests();
    } catch (error) {
      console.error("Error updating request status:", error);
      toast.error("Failed to update request status");
    } finally {
      setProcessingRequest(null);
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return <FiClock className="text-orange-500" size={16} />;
      case "approved":
        return <FiCheckCircle className="text-green-500" size={16} />;
      case "rejected":
        return <FiX className="text-red-500" size={16} />;
      default:
        return <FiAlertCircle className="text-gray-500" size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-orange-100 text-orange-800";
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type) => {
    return type === "return" ? (
      <FiRefreshCw className="text-blue-500" size={16} />
    ) : (
      <FiDollarSign className="text-purple-500" size={16} />
    );
  };

  const getTypeColor = (type) => {
    return type === "return"
      ? "bg-blue-100 text-blue-800"
      : "bg-purple-100 text-purple-800";
  };

  const filteredRequests = requests.filter((request) => {
    const matchesSearch =
      request.orderId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.userEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.reason?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || request.status === statusFilter;
    const matchesType = typeFilter === "all" || request.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const getStats = () => {
    const total = requests.length;
    const pending = requests.filter((r) => r.status === "pending").length;
    const approved = requests.filter((r) => r.status === "approved").length;
    const rejected = requests.filter((r) => r.status === "rejected").length;
    const returns = requests.filter((r) => r.type === "return").length;
    const refunds = requests.filter((r) => r.type === "refund").length;

    return { total, pending, approved, rejected, returns, refunds };
  };

  const stats = getStats();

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
          Returns & Refunds Management
        </h2>
        <p className="text-gray-600">
          Process customer return and refund requests
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">
                Total Requests
              </p>
              <p className="text-2xl font-bold">{stats.total}</p>
            </div>
            <FiFileText size={24} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Pending</p>
              <p className="text-2xl font-bold">{stats.pending}</p>
            </div>
            <FiClock size={24} className="text-orange-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Approved</p>
              <p className="text-2xl font-bold">{stats.approved}</p>
            </div>
            <FiCheckCircle size={24} className="text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-100 text-sm font-medium">Rejected</p>
              <p className="text-2xl font-bold">{stats.rejected}</p>
            </div>
            <FiX size={24} className="text-red-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Returns</p>
              <p className="text-2xl font-bold">{stats.returns}</p>
            </div>
            <FiRefreshCw size={24} className="text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-indigo-100 text-sm font-medium">Refunds</p>
              <p className="text-2xl font-bold">{stats.refunds}</p>
            </div>
            <FiDollarSign size={24} className="text-indigo-200" />
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
            <div className="relative">
              <FiSearch
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search requests..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-auto"
              />
            </div>

            <div className="relative">
              <FiFilter
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                size={16}
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white w-full sm:w-auto"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-auto"
            >
              <option value="all">All Types</option>
              <option value="return">Returns</option>
              <option value="refund">Refunds</option>
            </select>
          </div>

          <div className="text-sm text-gray-600">
            Showing {filteredRequests.length} of {requests.length} requests
          </div>
        </div>
      </div>

      {/* Requests List */}
      {filteredRequests.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
          <FiFileText size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Requests Found
          </h3>
          <p className="text-gray-500">
            No return or refund requests match your current filters
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredRequests.map((request) => (
            <div
              key={request.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      {getTypeIcon(request.type)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className="font-semibold text-lg text-gray-900">
                          {request.type === "return" ? "Return" : "Refund"}{" "}
                          Request
                        </h3>
                        <span
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(
                            request.type
                          )}`}
                        >
                          {getTypeIcon(request.type)}
                          <span>{request.type.toUpperCase()}</span>
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <FiPackage size={14} />
                          <span>
                            Order #{request.orderId?.slice(-8).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FiMail size={14} />
                          <span>{request.userEmail}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FiCalendar size={14} />
                          <span>
                            {new Date(request.requestedAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold text-green-600 mb-2">
                      ${parseFloat(request.totalAmount || 0).toFixed(2)}
                    </p>
                    <div
                      className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                        request.status
                      )}`}
                    >
                      {getStatusIcon(request.status)}
                      <span>{(request.status || "pending").toUpperCase()}</span>
                    </div>
                  </div>
                </div>

                {/* Request Details */}
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Reason</h4>
                      <p className="text-sm text-gray-700">{request.reason}</p>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">
                        Description
                      </h4>
                      <p className="text-sm text-gray-700">
                        {request.description}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Items */}
                <div className="mb-4">
                  <h4 className="font-medium text-gray-900 mb-3">
                    Items ({request.items?.length || 0})
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {request.items?.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center space-x-3 p-3 bg-white border border-gray-200 rounded-lg"
                      >
                        <div className="w-12 h-12 flex-shrink-0">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover rounded-lg"
                              onError={(e) => {
                                e.target.src =
                                  "https://via.placeholder.com/48x48?text=No+Image";
                              }}
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                              <FiPackage className="text-gray-400" size={16} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-gray-600">
                            ${item.price} × {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                  <button
                    onClick={() =>
                      setSelectedRequest(
                        selectedRequest?.id === request.id ? null : request
                      )
                    }
                    className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <FiEye size={16} />
                    <span>
                      {selectedRequest?.id === request.id
                        ? "Hide Details"
                        : "View Details"}
                    </span>
                  </button>

                  {request.status === "pending" && (
                    <div className="flex space-x-3">
                      <button
                        onClick={() =>
                          updateRequestStatus(
                            request.id,
                            "rejected",
                            request.orderId
                          )
                        }
                        disabled={processingRequest === request.id}
                        className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                      >
                        <FiX size={16} />
                        <span>Reject</span>
                      </button>
                      <button
                        onClick={() =>
                          updateRequestStatus(
                            request.id,
                            "approved",
                            request.orderId
                          )
                        }
                        disabled={processingRequest === request.id}
                        className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                      >
                        <FiCheck size={16} />
                        <span>Approve</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Expandable Details */}
                {selectedRequest?.id === request.id && (
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <h5 className="font-semibold text-gray-900 mb-4">
                      Complete Request Details
                    </h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h6 className="font-medium text-gray-900 mb-2">
                          Customer Information
                        </h6>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center space-x-2">
                            <FiUser size={14} className="text-gray-400" />
                            <span>{request.userId}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <FiMail size={14} className="text-gray-400" />
                            <span>{request.userEmail}</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h6 className="font-medium text-gray-900 mb-2">
                          Request Timeline
                        </h6>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center space-x-2">
                            <FiCalendar size={14} className="text-gray-400" />
                            <span>
                              Requested:{" "}
                              {new Date(request.requestedAt).toLocaleString()}
                            </span>
                          </div>
                          {request.processedAt && (
                            <div className="flex items-center space-x-2">
                              <FiCalendar size={14} className="text-gray-400" />
                              <span>
                                Processed:{" "}
                                {new Date(request.processedAt).toLocaleString()}
                              </span>
                            </div>
                          )}
                        </div>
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
  );
};

export default ReturnRefundManagement;
