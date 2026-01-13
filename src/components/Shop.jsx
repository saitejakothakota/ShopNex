import React, { useState, useEffect } from "react";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../firebase";
import ProductCard from "./ProductCard";
import { ClipLoader } from "react-spinners";
import { FiSearch, FiFilter, FiX, FiStar, FiTag } from "react-icons/fi";
import { useLocation } from "react-router-dom";

const Shop = ({ addToCart }) => {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [brandFilter, setBrandFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");
  const [saleFilter, setSaleFilter] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const itemsPerPage = 12;

  // Expanded product categories for general marketplace
  const productCategories = [
    { value: "", label: "All Categories" },
    { value: "electronics", label: "Electronics & Technology" },
    { value: "fashion", label: "Fashion & Clothing" },
    { value: "home-garden", label: "Home & Garden" },
    { value: "health-beauty", label: "Health & Beauty" },
    { value: "sports-outdoors", label: "Sports & Outdoors" },
    { value: "automotive", label: "Automotive" },
    { value: "books-media", label: "Books & Media" },
    { value: "toys-games", label: "Toys & Games" },
    { value: "grocery-food", label: "Grocery & Food" },
    { value: "jewelry-watches", label: "Jewelry & Watches" },
    { value: "tools-hardware", label: "Tools & Hardware" },
    { value: "office-supplies", label: "Office & School Supplies" },
    { value: "pet-supplies", label: "Pet Supplies" },
    { value: "baby-kids", label: "Baby & Kids" },
    { value: "musical-instruments", label: "Musical Instruments" },
    { value: "craft-hobbies", label: "Arts, Crafts & Hobbies" },
    { value: "furniture", label: "Furniture" },
    { value: "appliances", label: "Appliances" },
    { value: "shoes", label: "Shoes & Footwear" },
    { value: "bags-luggage", label: "Bags & Luggage" },
    { value: "other", label: "Other" },
  ];

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const categoryFromURL = queryParams.get("category");

  const fetchProducts = async () => {
    setLoading(true);
    const productsCollection = collection(db, "products");
    const productsSnapshot = await getDocs(productsCollection);
    const productsList = productsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      // Add mock rating if not present (you can implement real ratings later)
      rating: doc.data().rating || (Math.random() * 2 + 3).toFixed(1), // Random rating between 3-5
      reviewCount:
        doc.data().reviewCount || Math.floor(Math.random() * 100 + 10), // Random review count
    }));
    setProducts(productsList);
  };

  const fetchSales = async () => {
    try {
      const salesCollection = collection(db, "sales");
      const salesSnapshot = await getDocs(salesCollection);
      const salesList = salesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Filter only active sales
      const activeSales = salesList.filter((sale) => {
        const now = new Date();
        const startDate = new Date(sale.startDate);
        const endDate = new Date(sale.endDate);
        return sale.isActive && now >= startDate && now <= endDate;
      });

      setSales(activeSales);
    } catch (error) {
      console.error("Error fetching sales:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.all([fetchProducts(), fetchSales()]);
    if (categoryFromURL) {
      setCategoryFilter(categoryFromURL);
    }
  }, [categoryFromURL]);

  // Get sale info for a specific product
  const getProductSaleInfo = (productId) => {
    for (const sale of sales) {
      if (sale.productIds && sale.productIds.includes(productId)) {
        return sale;
      }
    }
    return null;
  };

  // Check if product is on sale
  const isProductOnSale = (productId) => {
    return getProductSaleInfo(productId) !== null;
  };

  // Calculate sale price for a product
  const calculateSalePrice = (product) => {
    const saleInfo = getProductSaleInfo(product.id);
    if (!saleInfo) return product.price;

    if (saleInfo.discountType === "percentage") {
      return product.price * (1 - saleInfo.discountValue / 100);
    } else {
      return Math.max(0, product.price - saleInfo.discountValue);
    }
  };

  // Get unique brands from products
  const getUniqueBrands = () => {
    const brands = products
      .map((product) => product.brand)
      .filter((brand) => brand && brand.trim() !== "")
      .filter((brand, index, array) => array.indexOf(brand) === index)
      .sort();
    return brands;
  };

  // Filter products based on all criteria
  const filteredProducts = products
    .filter(
      (product) =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (product.brand &&
          product.brand.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (product.description &&
          product.description.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .filter((product) =>
      categoryFilter
        ? product.category.toLowerCase() === categoryFilter.toLowerCase()
        : true
    )
    .filter((product) => {
      if (priceFilter === "low") {
        const price = calculateSalePrice(product);
        return price < 50;
      }
      if (priceFilter === "medium") {
        const price = calculateSalePrice(product);
        return price >= 50 && price <= 100;
      }
      if (priceFilter === "high") {
        const price = calculateSalePrice(product);
        return price > 100;
      }
      return true;
    })
    .filter((product) => (brandFilter ? product.brand === brandFilter : true))
    .filter((product) => {
      if (!ratingFilter) return true;
      const rating = parseFloat(product.rating);
      if (ratingFilter === "4+") return rating >= 4;
      if (ratingFilter === "3+") return rating >= 3;
      if (ratingFilter === "2+") return rating >= 2;
      return true;
    })
    .filter((product) => {
      if (saleFilter === "on-sale") return isProductOnSale(product.id);
      if (saleFilter === "regular") return !isProductOnSale(product.id);
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case "price-low":
          return calculateSalePrice(a) - calculateSalePrice(b);
        case "price-high":
          return calculateSalePrice(b) - calculateSalePrice(a);
        case "rating":
          return parseFloat(b.rating) - parseFloat(a.rating);
        case "newest":
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        case "name":
          return a.name.localeCompare(b.name);
        case "discount":
          // Sort by discount percentage (highest first)
          const aDiscount = isProductOnSale(a.id)
            ? ((a.price - calculateSalePrice(a)) / a.price) * 100
            : 0;
          const bDiscount = isProductOnSale(b.id)
            ? ((b.price - calculateSalePrice(b)) / b.price) * 100
            : 0;
          return bDiscount - aDiscount;
        default:
          return 0;
      }
    });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const currentItems = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const clearAllFilters = () => {
    setSearchQuery("");
    setCategoryFilter("");
    setPriceFilter("");
    setBrandFilter("");
    setRatingFilter("");
    setSaleFilter("");
    setSortBy("");
    setCurrentPage(1);
  };

  const hasActiveFilters =
    searchQuery ||
    categoryFilter ||
    priceFilter ||
    brandFilter ||
    ratingFilter ||
    saleFilter ||
    sortBy;

  const productsOnSale = products.filter((product) =>
    isProductOnSale(product.id)
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Shop Our Products
            </h1>
            <p className="text-gray-600">
              Discover amazing products from top brands
            </p>
            {productsOnSale.length > 0 && (
              <div className="mt-4 flex items-center space-x-2 bg-red-50 text-red-700 px-4 py-2 rounded-lg border border-red-200">
                <FiTag size={16} />
                <span className="font-medium">
                  🔥 {productsOnSale.length} products on sale now!
                </span>
              </div>
            )}
          </div>

          {/* Search and Filter Section */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
            {/* Main Search Bar */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 mb-6">
              <div className="relative flex-1 lg:max-w-md">
                <FiSearch
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search products, brands..."
                  className="pl-12 pr-4 py-3 w-full border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`flex items-center space-x-2 px-4 py-3 rounded-xl border transition-colors ${showFilters || hasActiveFilters
                    ? "bg-blue-50 border-blue-200 text-blue-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                >
                  <FiFilter size={16} />
                  <span>Filters</span>
                  {hasActiveFilters && (
                    <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                      {
                        [
                          categoryFilter,
                          priceFilter,
                          brandFilter,
                          ratingFilter,
                          saleFilter,
                          sortBy,
                        ].filter(Boolean).length
                      }
                    </span>
                  )}
                </button>

                {hasActiveFilters && (
                  <button
                    onClick={clearAllFilters}
                    className="flex items-center space-x-2 text-red-600 hover:text-red-700 px-4 py-3"
                  >
                    <FiX size={16} />
                    <span>Clear All</span>
                  </button>
                )}
              </div>
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 p-4 bg-gray-50 rounded-xl">
                {/* Category Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                  >
                    {productCategories.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Brand Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Brand
                  </label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={brandFilter}
                    onChange={(e) => setBrandFilter(e.target.value)}
                  >
                    <option value="">All Brands</option>
                    {getUniqueBrands().map((brand) => (
                      <option key={brand} value={brand}>
                        {brand}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Price Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Range
                  </label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(e.target.value)}
                  >
                    <option value="">All Prices</option>
                    <option value="low">Under $50</option>
                    <option value="medium">$50 - $100</option>
                    <option value="high">Above $100</option>
                  </select>
                </div>

                {/* Rating Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Rating
                  </label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={ratingFilter}
                    onChange={(e) => setRatingFilter(e.target.value)}
                  >
                    <option value="">All Ratings</option>
                    <option value="4+">4★ & above</option>
                    <option value="3+">3★ & above</option>
                    <option value="2+">2★ & above</option>
                  </select>
                </div>

                {/* Sale Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sale Status
                  </label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={saleFilter}
                    onChange={(e) => setSaleFilter(e.target.value)}
                  >
                    <option value="">All Products</option>
                    <option value="on-sale">On Sale</option>
                    <option value="regular">Regular Price</option>
                  </select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <select
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                  >
                    <option value="">Default</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="rating">Highest Rated</option>
                    <option value="discount">Biggest Discount</option>
                    <option value="newest">Newest First</option>
                    <option value="name">Name A-Z</option>
                  </select>
                </div>
              </div>
            )}

            {/* Results Summary */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                Showing {currentItems.length} of {filteredProducts.length}{" "}
                products
                {searchQuery && (
                  <span className="ml-2">
                    for "<strong>{searchQuery}</strong>"
                  </span>
                )}
              </div>

              {/* Active Filters Display */}
              {hasActiveFilters && (
                <div className="flex flex-wrap gap-2">
                  {categoryFilter && (
                    <span className="inline-flex items-center space-x-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                      <span>
                        {
                          productCategories.find(
                            (c) => c.value === categoryFilter
                          )?.label
                        }
                      </span>
                      <button onClick={() => setCategoryFilter("")}>
                        <FiX size={14} />
                      </button>
                    </span>
                  )}
                  {brandFilter && (
                    <span className="inline-flex items-center space-x-1 bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                      <span>{brandFilter}</span>
                      <button onClick={() => setBrandFilter("")}>
                        <FiX size={14} />
                      </button>
                    </span>
                  )}
                  {priceFilter && (
                    <span className="inline-flex items-center space-x-1 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                      <span>
                        {priceFilter === "low" && "Under $50"}
                        {priceFilter === "medium" && "$50-$100"}
                        {priceFilter === "high" && "Above $100"}
                      </span>
                      <button onClick={() => setPriceFilter("")}>
                        <FiX size={14} />
                      </button>
                    </span>
                  )}
                  {ratingFilter && (
                    <span className="inline-flex items-center space-x-1 bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm">
                      <FiStar size={12} className="fill-current" />
                      <span>{ratingFilter}</span>
                      <button onClick={() => setRatingFilter("")}>
                        <FiX size={14} />
                      </button>
                    </span>
                  )}
                  {saleFilter && (
                    <span className="inline-flex items-center space-x-1 bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">
                      <FiTag size={12} />
                      <span>
                        {saleFilter === "on-sale" ? "On Sale" : "Regular Price"}
                      </span>
                      <button onClick={() => setSaleFilter("")}>
                        <FiX size={14} />
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Loading Spinner */}
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <ClipLoader size={50} color={"#3B82F6"} loading={loading} />
            </div>
          ) : (
            <div>
              {/* Product Grid */}
              {currentItems.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
                  <div className="text-gray-400 text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No Products Found
                  </h3>
                  <p className="text-gray-500 mb-6">
                    Try adjusting your search or filter criteria
                  </p>
                  {hasActiveFilters && (
                    <button
                      onClick={clearAllFilters}
                      className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors"
                    >
                      Clear All Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {currentItems.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      addToCart={addToCart}
                      saleInfo={getProductSaleInfo(product.id)}
                    />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-12 flex justify-center items-center space-x-2">
                  {/* Previous Button */}
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>

                  {/* Page Numbers */}
                  {[...Array(Math.min(totalPages, 7))].map((_, index) => {
                    let pageNumber;
                    if (totalPages <= 7) {
                      pageNumber = index + 1;
                    } else {
                      if (currentPage <= 4) {
                        pageNumber = index + 1;
                      } else if (currentPage >= totalPages - 3) {
                        pageNumber = totalPages - 6 + index;
                      } else {
                        pageNumber = currentPage - 3 + index;
                      }
                    }

                    return (
                      <button
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
                        className={`px-4 py-2 rounded-lg transition-colors ${currentPage === pageNumber
                          ? "bg-blue-600 text-white"
                          : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                          }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}

                  {/* Next Button */}
                  <button
                    onClick={() =>
                      setCurrentPage(Math.min(totalPages, currentPage + 1))
                    }
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
