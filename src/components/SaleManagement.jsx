import React, { useState, useEffect } from "react";
import {
  FiTag,
  FiPercent,
  FiCalendar,
  FiPackage,
  FiPlus,
  FiEdit,
  FiTrash2,
  FiEye,
  FiX,
  FiSave,
  FiSearch,
  FiFilter,
  FiToggleLeft,
  FiToggleRight,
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
} from "firebase/firestore";
import { db } from "../firebase";

const SaleManagement = () => {
  const [sales, setSales] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [productSearchTerm, setProductSearchTerm] = useState("");
  const [selectAllProducts, setSelectAllProducts] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");


  const [saleData, setSaleData] = useState({
    title: "",
    description: "",
    discountType: "percentage", // percentage or fixed
    discountValue: "",
    startDate: "",
    endDate: "",
    isActive: true,
    productIds: [],
  });

  useEffect(() => {
    fetchSales();
    fetchProducts();
  }, []);

  const fetchSales = async () => {
    try {
      setLoading(true);
      const salesQuery = query(
        collection(db, "sales"),
        orderBy("createdAt", "desc")
      );
      const salesSnapshot = await getDocs(salesQuery);
      const salesList = salesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setSales(salesList);
    } catch (error) {
      console.error("Error fetching sales:", error);
      toast.error("Failed to fetch sales");
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const productsCollection = collection(db, "products");
      const productsSnapshot = await getDocs(productsCollection);
      const productsList = productsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProducts(productsList);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const allCategories = [...new Set(products.map((p) => p.category))];

  const resetForm = () => {
    setSaleData({
      title: "",
      description: "",
      discountType: "percentage",
      discountValue: "",
      startDate: "",
      endDate: "",
      isActive: true,
      productIds: [],
    });
    setSelectedProducts([]);
    setEditingSale(null);
    setSelectedCategory("all");
    setSelectAllProducts(false);
    setProductSearchTerm("");
  };

  const handleCreateSale = async () => {
    try {
      if (!saleData.title.trim()) {
        toast.error("Sale title is required");
        return;
      }
      if (!saleData.discountValue || parseFloat(saleData.discountValue) <= 0) {
        toast.error("Valid discount value is required");
        return;
      }
      if (!saleData.startDate || !saleData.endDate) {
        toast.error("Start and end dates are required");
        return;
      }
      if (selectedProducts.length === 0) {
        toast.error("Please select at least one product");
        return;
      }

      const newSale = {
        ...saleData,
        discountValue: parseFloat(saleData.discountValue),
        productIds: selectedProducts.map((p) => p.id),
        startDate: new Date(saleData.startDate).toISOString(),
        endDate: new Date(saleData.endDate).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await addDoc(collection(db, "sales"), newSale);
      toast.success("Sale created successfully!");
      setShowCreateModal(false);
      resetForm();
      fetchSales();
    } catch (error) {
      console.error("Error creating sale:", error);
      toast.error("Failed to create sale");
    }
  };

  const handleUpdateSale = async () => {
    try {
      if (!editingSale) return;

      const updatedSale = {
        ...saleData,
        discountValue: parseFloat(saleData.discountValue),
        productIds: selectedProducts.map((p) => p.id),
        startDate: new Date(saleData.startDate).toISOString(),
        endDate: new Date(saleData.endDate).toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await updateDoc(doc(db, "sales", editingSale.id), updatedSale);
      toast.success("Sale updated successfully!");
      setShowCreateModal(false);
      resetForm();
      fetchSales();
    } catch (error) {
      console.error("Error updating sale:", error);
      toast.error("Failed to update sale");
    }
  };

  const handleEditSale = (sale) => {
    setEditingSale(sale);
    setSaleData({
      title: sale.title,
      description: sale.description,
      discountType: sale.discountType,
      discountValue: sale.discountValue.toString(),
      startDate: new Date(sale.startDate).toISOString().split("T")[0],
      endDate: new Date(sale.endDate).toISOString().split("T")[0],
      isActive: sale.isActive,
      productIds: sale.productIds,
    });

    // Set selected products
    const saleProducts = products.filter((p) => sale.productIds.includes(p.id));
    setSelectedProducts(saleProducts);
    setShowCreateModal(true);
  };

  const handleDeleteSale = async (saleId) => {
    if (window.confirm("Are you sure you want to delete this sale?")) {
      try {
        await deleteDoc(doc(db, "sales", saleId));
        toast.success("Sale deleted successfully!");
        fetchSales();
      } catch (error) {
        console.error("Error deleting sale:", error);
        toast.error("Failed to delete sale");
      }
    }
  };

  const toggleSaleStatus = async (sale) => {
    try {
      await updateDoc(doc(db, "sales", sale.id), {
        isActive: !sale.isActive,
        updatedAt: new Date().toISOString(),
      });
      toast.success(`Sale ${!sale.isActive ? "activated" : "deactivated"}`);
      fetchSales();
    } catch (error) {
      console.error("Error toggling sale status:", error);
      toast.error("Failed to update sale status");
    }
  };

  const isSaleActive = (sale) => {
    const now = new Date();
    const startDate = new Date(sale.startDate);
    const endDate = new Date(sale.endDate);
    return sale.isActive && now >= startDate && now <= endDate;
  };

  const filteredSales = sales.filter((sale) => {
    const matchesSearch =
      sale.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.description?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && isSaleActive(sale)) ||
      (statusFilter === "inactive" && !isSaleActive(sale)) ||
      (statusFilter === "scheduled" && new Date(sale.startDate) > new Date());

    return matchesSearch && matchesStatus;
  });

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(productSearchTerm.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Handle selecting/unselecting a single product
  const handleProductSelect = (product) => {
    const isSelected = selectedProducts.some((p) => p.id === product.id);
    let updatedSelection;

    if (isSelected) {
      updatedSelection = selectedProducts.filter((p) => p.id !== product.id);
    } else {
      updatedSelection = [...selectedProducts, product];
    }

    setSelectedProducts(updatedSelection);

    // Update "Select All" checkbox
    const allFilteredSelected = filteredProducts.every((p) =>
      updatedSelection.some((sp) => sp.id === p.id)
    );
    setSelectAllProducts(allFilteredSelected);
  };

  // Handle category change
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);

    // Automatically select filtered products in this category
    const filtered = category === "all"
      ? products
      : products.filter((p) => p.category === category);

    setSelectedProducts(filtered);

    // Update "Select All" checkbox
    const allSelected = filtered.length > 0 && filtered.every((p) =>
      filtered.every((fp) => filtered.some((sp) => sp.id === fp.id))
    );
    setSelectAllProducts(allSelected);
  };

  const getStats = () => {
    const total = sales.length;
    const active = sales.filter((sale) => isSaleActive(sale)).length;
    const scheduled = sales.filter(
      (sale) => new Date(sale.startDate) > new Date()
    ).length;
    const expired = sales.filter(
      (sale) => new Date(sale.endDate) < new Date()
    ).length;

    return { total, active, scheduled, expired };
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
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Sale Management</h2>
          <p className="text-gray-600 mt-2">Create and manage product sales</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowCreateModal(true);
          }}
          className="bg-gradient-to-r from-green-600 to-green-700 text-white px-6 py-3 rounded-xl flex items-center space-x-2 hover:from-green-700 hover:to-green-800 transition-all shadow-lg"
        >
          <FiPlus size={20} />
          <span>Create Sale</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Sales</p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <FiTag size={32} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Active Sales</p>
              <p className="text-3xl font-bold">{stats.active}</p>
            </div>
            <FiPercent size={32} className="text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Scheduled</p>
              <p className="text-3xl font-bold">{stats.scheduled}</p>
            </div>
            <FiCalendar size={32} className="text-orange-200" />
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
                placeholder="Search sales..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="scheduled">Scheduled</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="text-sm text-gray-600">
            Showing {filteredSales.length} of {sales.length} sales
          </div>
        </div>
      </div>

      {/* Sales List */}
      {filteredSales.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
          <FiTag size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Sales Found
          </h3>
          <p className="text-gray-500">Create your first sale to get started</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {filteredSales.map((sale) => (
            <div
              key={sale.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900">
                      {sale.title}
                    </h3>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${isSaleActive(sale)
                        ? "bg-green-100 text-green-800"
                        : new Date(sale.startDate) > new Date()
                          ? "bg-orange-100 text-orange-800"
                          : "bg-red-100 text-red-800"
                        }`}
                    >
                      {isSaleActive(sale)
                        ? "Active"
                        : new Date(sale.startDate) > new Date()
                          ? "Scheduled"
                          : "Expired"}
                    </span>
                  </div>
                  <p className="text-gray-600 mb-3">{sale.description}</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Discount:</span>
                      <span className="font-medium ml-2">
                        {sale.discountType === "percentage"
                          ? `${sale.discountValue}%`
                          : `$${sale.discountValue}`}{" "}
                        OFF
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Start Date:</span>
                      <span className="font-medium ml-2">
                        {new Date(sale.startDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">End Date:</span>
                      <span className="font-medium ml-2">
                        {new Date(sale.endDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3">
                    <span className="text-gray-500 text-sm">
                      Products in sale:
                    </span>
                    <span className="font-medium ml-2">
                      {sale.productIds?.length || 0} products
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => toggleSaleStatus(sale)}
                    className={`p-2 rounded-lg transition-colors ${sale.isActive
                      ? "text-green-600 hover:bg-green-50"
                      : "text-gray-400 hover:bg-gray-50"
                      }`}
                    title={sale.isActive ? "Deactivate Sale" : "Activate Sale"}
                  >
                    {sale.isActive ? (
                      <FiToggleRight size={24} />
                    ) : (
                      <FiToggleLeft size={24} />
                    )}
                  </button>
                  <button
                    onClick={() => handleEditSale(sale)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit Sale"
                  >
                    <FiEdit size={18} />
                  </button>
                  <button
                    onClick={() => handleDeleteSale(sale.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete Sale"
                  >
                    <FiTrash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Sale Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-900">
                  {editingSale ? "Edit Sale" : "Create New Sale"}
                </h3>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX size={24} />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sale Title *
                  </label>
                  <input
                    type="text"
                    value={saleData.title}
                    onChange={(e) =>
                      setSaleData({ ...saleData, title: e.target.value })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="e.g., Summer Sale 2024"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount Type *
                  </label>
                  <select
                    value={saleData.discountType}
                    onChange={(e) =>
                      setSaleData({ ...saleData, discountType: e.target.value })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount ($)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={saleData.description}
                  onChange={(e) =>
                    setSaleData({ ...saleData, description: e.target.value })
                  }
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe your sale..."
                  rows="3"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={saleData.discountValue}
                    onChange={(e) =>
                      setSaleData({
                        ...saleData,
                        discountValue: e.target.value,
                      })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={
                      saleData.discountType === "percentage" ? "25" : "10.00"
                    }
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={saleData.startDate}
                    onChange={(e) =>
                      setSaleData({ ...saleData, startDate: e.target.value })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={saleData.endDate}
                    onChange={(e) =>
                      setSaleData({ ...saleData, endDate: e.target.value })
                    }
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Product Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Products for Sale *
                </label>

                {/* Product Search */}
                <div className="mb-4">
                  <div className="relative">
                    <FiSearch
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                      size={16}
                    />
                    <input
                      type="text"
                      placeholder="Search for a specific product..."
                      value={productSearchTerm}
                      onChange={(e) => setProductSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                {/* Category Filter + Select All */}
                <div className="flex items-center justify-between mb-3">

                  {/* Category Dropdown */}
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="p-2 border border-gray-300 rounded-lg"
                  >
                    <option value="all">Select Category wise</option>
                    {allCategories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>

                  {/* Select All Checkbox */}
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectAllProducts}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setSelectAllProducts(checked);

                        if (checked) {
                          // Select all filtered products
                          setSelectedProducts(filteredProducts);
                        } else {
                          // Clear selection
                          setSelectedProducts([]);
                        }
                      }}
                    />
                    <span className="text-sm text-gray-700">Select All</span>
                  </label>
                </div>

                {/* Product List */}
                <div className="max-h-64 overflow-y-auto border border-gray-300 rounded-lg">
                  {filteredProducts.length === 0 ? (
                    <div className="p-4 text-center text-gray-500">
                      {productSearchTerm
                        ? "No products found matching your search"
                        : "No products available"}
                    </div>
                  ) : (
                    filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className={`flex items-center space-x-3 p-3 border-b border-gray-200 last:border-b-0 cursor-pointer hover:bg-gray-50 ${selectedProducts.some((p) => p.id === product.id)
                          ? "bg-blue-50"
                          : ""
                          }`}
                        onClick={() => handleProductSelect(product)}
                      >
                        <input
                          type="checkbox"
                          checked={selectedProducts.some(
                            (p) => p.id === product.id
                          )}
                          onChange={() => { }}
                          className="w-4 h-4 text-blue-600 border-gray-300 rounded"
                        />
                        <div className="w-12 h-12 flex-shrink-0">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                              <FiPackage className="text-gray-400" size={16} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-gray-900">
                            {product.name}
                          </p>
                          <p className="text-sm text-gray-600">
                            ${product.price} • {product.category}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 flex space-x-3">
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  resetForm();
                }}
                className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={editingSale ? handleUpdateSale : handleCreateSale}
                className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2"
              >
                <FiSave size={16} />
                <span>{editingSale ? "Update Sale" : "Create Sale"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SaleManagement;
