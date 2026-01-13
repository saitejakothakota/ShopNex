import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  FiHeart,
  FiShoppingCart,
  FiStar,
  FiTruck,
  FiShield,
  FiRefreshCw,
  FiCheck,
  FiMinus,
  FiPlus,
  FiShare2,
  FiMessageSquare,
  FiTag,
  FiClock,
} from "react-icons/fi";
import {
  auth,
  onAuthStateChanged,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  db,
  updateDoc,
  doc,
  getDoc,
} from "../firebase";
import { toast } from "react-toastify";
import { ClipLoader } from "react-spinners";
import { serverTimestamp } from "firebase/firestore";

const ProductDetail = ({ addToCart }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [saleInfo, setSaleInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("description");
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [user, setUser] = useState(null);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser && product) {
        checkWishlistStatus(currentUser.email);
      }
    });

    return () => unsubscribe();
  }, [product]);

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    fetchSaleInfo();
  }, [id]);

  const isAdminUser = async (email) => {
    const q = query(collection(db, "admins"), where("email", "==", email));
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  };

  const fetchProduct = async () => {
    try {
      // First try to fetch from Firebase
      const productDoc = await getDoc(doc(db, "products", id));

      if (productDoc.exists()) {
        const productData = { id: productDoc.id, ...productDoc.data() };
        setProduct(productData);
      } else {
        // Fallback to local products data or show not found
        toast.error("Product not found");
        navigate("/shop");
      }
    } catch (error) {
      console.error("Error fetching product:", error);
      toast.error("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const fetchSaleInfo = async () => {
    try {
      const salesCollection = collection(db, "sales");
      const salesSnapshot = await getDocs(salesCollection);
      const salesList = salesSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Find active sale for this product
      const activeSale = salesList.find((sale) => {
        const now = new Date();
        const startDate = new Date(sale.startDate);
        const endDate = new Date(sale.endDate);
        const isActive = sale.isActive && now >= startDate && now <= endDate;
        const includesProduct = sale.productIds && sale.productIds.includes(id);
        return isActive && includesProduct;
      });

      setSaleInfo(activeSale || null);
    } catch (error) {
      console.error("Error fetching sale info:", error);
    }
  };

  const fetchReviews = async () => {
    try {
      const reviewsQuery = query(
        collection(db, "reviews"),
        where("productId", "==", id)
      );
      const querySnapshot = await getDocs(reviewsQuery);
      const reviewsList = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setReviews(
        reviewsList.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        )
      );
    } catch (error) {
      console.error("Error fetching reviews:", error);
    }
  };

  const checkWishlistStatus = async (userEmail) => {
    try {
      const wishlistQuery = query(
        collection(db, "wishlist"),
        where("userEmail", "==", userEmail),
        where("productId", "==", id)
      );
      const querySnapshot = await getDocs(wishlistQuery);

      if (!querySnapshot.empty) {
        const wishlistData = querySnapshot.docs[0].data();
        setIsWishlisted(wishlistData.isActive !== false);
      }
    } catch (error) {
      console.error("Error checking wishlist status:", error);
    }
  };

  const toggleWishlist = async () => {
    if (!user) {
      toast.error("Please login to add items to wishlist");
      return;
    }

    try {
      const wishlistQuery = query(
        collection(db, "wishlist"),
        where("userEmail", "==", user.email),
        where("productId", "==", id)
      );
      const querySnapshot = await getDocs(wishlistQuery);

      if (querySnapshot.empty) {
        await addDoc(collection(db, "wishlist"), {
          userEmail: user.email,
          userId: user.uid,
          productId: id,
          productName: product.name,
          productPrice: calculateFinalPrice(),
          productImage: product.image,
          productCategory: product.category,
          isActive: true,
          createdAt: new Date().toISOString(),
        });
        setIsWishlisted(true);
        toast.success("Added to wishlist!");
      } else {
        const wishlistDoc = querySnapshot.docs[0];
        const currentStatus = wishlistDoc.data().isActive !== false;

        await updateDoc(doc(db, "wishlist", wishlistDoc.id), {
          isActive: !currentStatus,
          updatedAt: new Date().toISOString(),
        });

        setIsWishlisted(!currentStatus);
        toast.success(
          !currentStatus ? "Added to wishlist!" : "Removed from wishlist!"
        );
      }
    } catch (error) {
      console.error("Error updating wishlist:", error);
      toast.error("Failed to update wishlist");
    }
  };

  const calculateFinalPrice = () => {
    if (!saleInfo || !product) return product?.price || 0;

    if (saleInfo.discountType === "percentage") {
      return product.price * (1 - saleInfo.discountValue / 100);
    } else {
      return Math.max(0, product.price - saleInfo.discountValue);
    }
  };

  const getSavingsAmount = () => {
    if (!saleInfo || !product) return 0;
    return product.price - calculateFinalPrice();
  };

  const getDiscountPercentage = () => {
    if (!saleInfo || !product) return 0;

    if (saleInfo.discountType === "percentage") {
      return saleInfo.discountValue;
    } else {
      return Math.round((saleInfo.discountValue / product.price) * 100);
    }
  };

  const isOnSale = () => {
    return saleInfo !== null;
  };

  const handleAddToCart = () => {
    const productToAdd = {
      ...product,
      quantity,
      price: calculateFinalPrice(),
      originalPrice: isOnSale() ? product.price : undefined,
      isOnSale: isOnSale(),
      saleInfo: isOnSale() ? saleInfo : undefined,
    };

    addToCart(productToAdd);
    toast.success(`${product.name} added to cart!`);
  };

  const handleNotifyMe = async () => {
    const user = auth.currentUser;
      if (!user) {
        toast.error("Please login to request notification.");
        return;
      }

      // Check if user is Admin and do not create any notifications.
      const admin = await isAdminUser(user.email);

      if (admin) {
        return;
      }

      // Check if notification already exists for this user and product
      const duplicateSnapshot = await getDocs(
        query(collection(db,"notifications"),
          where("userEmail", "==", user.email),
          where("productId", "==", product.id)
        )
      );

      if(!duplicateSnapshot.empty) {
        toast.info("You have already requested notification for this product.");
        return;
      }

      try {
        await addDoc(collection(db, "notifications"), {
          userEmail: user.email,
          productId: product.id,
          productName: product.name,
          createdAt: serverTimestamp(),
        });
        if (!admin) {
          toast.success("Recieved your request! We’ll notify you when this product is back in stock!");
        }
      } catch (error) {
        if (!admin) toast.error("Failed to submit notification request.");
      }
  };

  // const submitReview = async () => {
  //   if (!user) {
  //     toast.error("Please login to submit a review");
  //     return;
  //   }

  //   if (!newReview.comment.trim()) {
  //     toast.error("Please write a review comment");
  //     return;
  //   }

  //   setIsSubmittingReview(true);

  //   try {
  //     await addDoc(collection(db, "reviews"), {
  //       productId: id,
  //       userEmail: user.email,
  //       userName: user.displayName || user.email.split("@")[0],
  //       rating: newReview.rating,
  //       comment: newReview.comment.trim(),
  //       createdAt: new Date().toISOString(),
  //     });

  //     setNewReview({ rating: 5, comment: "" });
  //     fetchReviews();
  //     toast.success("Review submitted successfully!");
  //   } catch (error) {
  //     console.error("Error submitting review:", error);
  //     toast.error("Failed to submit review");
  //   } finally {
  //     setIsSubmittingReview(false);
  //   }
  // };

  const calculateAverageRating = () => {
    if (reviews.length === 0) return 0;
    const total = reviews.reduce((sum, review) => sum + review.rating, 0);
    return (total / reviews.length).toFixed(1);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <ClipLoader size={50} color="#3B82F6" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Product Not Found
          </h2>
          <button
            onClick={() => navigate("/shop")}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
          >
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  // Mock additional images for gallery (you can extend this based on your product data structure)
  const productImages = product.images || [
    product.image,
    product.image,
    product.image,
  ];

  const finalPrice = calculateFinalPrice();
  const savingsAmount = getSavingsAmount();
  const discountPercentage = getDiscountPercentage();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <nav className="mb-8">
          <ol className="flex items-center space-x-2 text-sm">
            <li>
              <span
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
                onClick={() => navigate("/")}
              >
                Home
              </span>
            </li>
            <li>
              <span className="text-gray-400">/</span>
            </li>
            <li>
              <span
                className="text-gray-500 hover:text-gray-700 cursor-pointer"
                onClick={() => navigate("/shop")}
              >
                Shop
              </span>
            </li>
            <li>
              <span className="text-gray-400">/</span>
            </li>
            <li>
              <span className="text-gray-900 font-medium">{product.name}</span>
            </li>
          </ol>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-2xl shadow-lg overflow-hidden relative">
              <img
                src={productImages[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />

              {/* Sale Badge */}
              {isOnSale() && (
                <div className="absolute top-4 left-4 z-10">
                  <div className="bg-gradient-to-r from-red-500 to-red-600 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg flex items-center space-x-1">
                    <FiTag size={14} />
                    <span>{discountPercentage}% OFF</span>
                  </div>
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            <div className="flex space-x-4">
              {productImages.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${selectedImage === index
                    ? "border-blue-500 shadow-lg"
                    : "border-gray-200"
                    }`}
                >
                  <img
                    src={image}
                    alt={`View ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Information */}
          <div className="space-y-6">
            {/* Header */}
            <div>
              <p className="text-sm text-blue-600 font-medium uppercase tracking-wide mb-2">
                {product.category}
              </p>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {product.name}
              </h1>

              {/* Rating */}
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <FiStar
                      key={i}
                      size={18}
                      className={
                        i < Math.floor(calculateAverageRating())
                          ? "text-yellow-400 fill-current"
                          : "text-gray-300"
                      }
                    />
                  ))}
                </div>
                <span className="text-gray-600">
                  ({calculateAverageRating()}) • {reviews.length} reviews
                </span>
              </div>

              {/* Sale Info */}
              {isOnSale() && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                  <div className="flex items-center space-x-2 mb-2">
                    <FiTag className="text-red-600" size={16} />
                    <span className="font-bold text-red-800">
                      {saleInfo.title}
                    </span>
                  </div>
                  <p className="text-sm text-red-600 mb-2">
                    {saleInfo.description}
                  </p>
                  <div className="flex items-center space-x-2 text-sm text-red-600">
                    <FiClock size={14} />
                    <span>
                      Sale ends{" "}
                      {new Date(saleInfo.endDate).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}

              {/* Price */}
              <div className="flex items-center space-x-4 mb-6">
                {isOnSale() ? (
                  <>
                    <span className="text-4xl font-bold text-red-600">
                      ${finalPrice.toFixed(2)}
                    </span>
                    <span className="text-2xl text-gray-500 line-through">
                      ${product.price.toFixed(2)}
                    </span>
                    <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                      Save ${savingsAmount.toFixed(2)}
                    </span>
                  </>
                ) : (
                  <span className="text-4xl font-bold text-gray-900">
                    ${product.price.toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            {/*Stock Availability */}
            {/* Availability */}
            <div className="mt-2">
              {product.inventory > 10 && (
                <span className="text-green-600 font-semibold">
                  In Stock ({product.inventory} available)
                </span>
              )}

              {product.inventory <= 10 && product.inventory > 0 && (
                <span className="text-yellow-600 font-semibold">
                  Only {product.inventory} left!
                </span>
              )}

              {product.inventory === 0 && (
                <span className="text-red-600 font-semibold">
                  Out of Stock
                </span>
              )}
            </div>
            {/* Quick Description */}
            <div
              className={`rounded-xl p-6 ${isOnSale() ? "bg-red-50" : "bg-blue-50"
                }`}
            >
              <p className="text-gray-700 leading-relaxed">
                {product.description ||
                  "Experience premium quality and exceptional design with this carefully crafted product. Perfect for those who appreciate attention to detail and superior craftsmanship."}
              </p>
            </div>

            {/* Quantity and Actions */}
            <div className="space-y-4">
              <div className="flex items-center space-x-4">
                <label className="text-sm font-medium text-gray-700">
                  Quantity:
                </label>
                <div className="flex items-center space-x-3">

                  {/* Decrease */}
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    <FiMinus size={16} />
                  </button>

                  {/* Display quantity */}
                  <span className="w-12 text-center font-semibold">
                    {quantity}
                  </span>

                  {/* Increase (limited by stock) */}
                  <button
                    onClick={() =>
                      setQuantity(
                        Math.min(product.inventory || 1, quantity + 1)
                      )
                    }
                    className={`w-10 h-10 rounded-lg border border-gray-300 flex items-center justify-center 
                      ${quantity >= product.inventory
                        ? "opacity-50 cursor-not-allowed"
                        : "hover:bg-gray-50"
                      }`}
                    disabled={quantity >= product.inventory}
                  >
                    <FiPlus size={16} />
                  </button>
                </div>
              </div>

              <div className="flex space-x-4">
                {product.inventory === 0 ? (
                  <div className="flex w-full gap-3">
                    {/* Left Half - Out of Stock button implementation */}
                    <button
                      disabled
                      className={`flex-1 font-semibold py-4 px-6 rounded-xl transition-all flex items-center justify-center space-x-2
                               bg-gray-300 text-gray-600 cursor-not-allowed`}
                    >
                      <FiShoppingCart size={20} />
                      <span>Out of Stock</span>
                    </button>

                    {/* Right Half - Notify Me button implementation */}
                    <button
                      onClick={handleNotifyMe}
                      className="flex-1 font-semibold py-4 px-6 rounded-xl transition-all flex items-center justify-center 
                               bg-orange-500 text-white"
                    >
                      Notify Me!
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={handleAddToCart}
                    disabled={false}
                    className={`flex-1 font-semibold py-4 px-6 rounded-xl transition-all flex items-center justify-center space-x-2
                                bg-gradient-to-r from-blue-600 to-blue-700 text-white`}
                  >
                    <FiShoppingCart size={20} />
                    <span>
                      Add to Cart{isOnSale() ? ` - $${finalPrice.toFixed(2)}` : ""}
                    </span>
                  </button>
                )}

                <button
                  onClick={toggleWishlist}
                  className={`px-6 py-4 rounded-xl border-2 transition-all ${isWishlisted
                    ? "bg-red-50 border-red-200 text-red-600"
                    : "bg-white border-gray-200 text-gray-600 hover:border-red-200 hover:text-red-600"
                    }`}
                >
                  <FiHeart
                    size={20}
                    className={isWishlisted ? "fill-current" : ""}
                  />
                </button>

                <button className="px-6 py-4 rounded-xl border-2 border-gray-200 text-gray-600 hover:border-blue-200 hover:text-blue-600 transition-all">
                  <FiShare2 size={20} />
                </button>
              </div>
            </div>

            {/* Features */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                <FiTruck className="mx-auto text-blue-600 mb-2" size={24} />
                <p className="text-sm font-medium text-gray-900">
                  Free Shipping
                </p>
                <p className="text-xs text-gray-500">On orders over $50</p>
              </div>
              <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                <FiShield className="mx-auto text-green-600 mb-2" size={24} />
                <p className="text-sm font-medium text-gray-900">
                  2 Year Warranty
                </p>
                <p className="text-xs text-gray-500">Full protection</p>
              </div>
              <div className="text-center p-4 bg-white rounded-xl shadow-sm">
                <FiRefreshCw
                  className="mx-auto text-purple-600 mb-2"
                  size={24}
                />
                <p className="text-sm font-medium text-gray-900">
                  Easy Returns
                </p>
                <p className="text-xs text-gray-500">30-day policy</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs Section */}
        <div className="mt-16 bg-white rounded-2xl shadow-lg overflow-hidden">
          {/* Tab Navigation */}
          <div className="border-b border-gray-200">
            <nav className="flex">
              {[
                { id: "description", label: "Description" },
                { id: "specifications", label: "Specifications" },
                { id: "reviews", label: `Reviews (${reviews.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-8 py-4 font-medium text-sm transition-all ${activeTab === tab.id
                    ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50"
                    : "text-gray-500 hover:text-gray-700"
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-8">
            {activeTab === "description" && (
              <div className="prose max-w-none">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">
                  Product Description
                </h3>
                <div className="space-y-4 text-gray-700 leading-relaxed">
                  <p>
                    {product.fullDescription ||
                      "This exceptional product combines innovative design with premium materials to deliver an unparalleled experience. Crafted with meticulous attention to detail, it represents the perfect balance of form and function."}
                  </p>
                  <p>
                    Whether you're looking for everyday reliability or special
                    occasion elegance, this product delivers on all fronts. Its
                    versatile design makes it suitable for various occasions
                    while maintaining the highest standards of quality and
                    performance.
                  </p>
                  <h4 className="text-lg font-semibold text-gray-900 mt-6 mb-3">
                    Key Features:
                  </h4>
                  <ul className="space-y-2">
                    <li className="flex items-center space-x-2">
                      <FiCheck className="text-green-600" size={16} />
                      <span>Premium quality materials</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <FiCheck className="text-green-600" size={16} />
                      <span>Durable construction</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <FiCheck className="text-green-600" size={16} />
                      <span>Versatile design</span>
                    </li>
                    <li className="flex items-center space-x-2">
                      <FiCheck className="text-green-600" size={16} />
                      <span>Easy maintenance</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === "specifications" && (
              <div>
                <h3 className="text-2xl font-bold text-gray-900 mb-6">
                  Specifications
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-2">
                      <dt className="text-sm font-medium text-gray-500">
                        Category
                      </dt>
                      <dd className="text-base text-gray-900 capitalize">
                        {product.category}
                      </dd>
                    </div>
                    <div className="border-b border-gray-200 pb-2">
                      <dt className="text-sm font-medium text-gray-500">
                        Material
                      </dt>
                      <dd className="text-base text-gray-900">
                        {product.material || "Premium Quality"}
                      </dd>
                    </div>
                    <div className="border-b border-gray-200 pb-2">
                      <dt className="text-sm font-medium text-gray-500">
                        Color
                      </dt>
                      <dd className="text-base text-gray-900">
                        {product.color || "Multiple Options"}
                      </dd>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="border-b border-gray-200 pb-2">
                      <dt className="text-sm font-medium text-gray-500">
                        Dimensions
                      </dt>
                      <dd className="text-base text-gray-900">
                        {product.dimensions || "Standard Size"}
                      </dd>
                    </div>
                    <div className="border-b border-gray-200 pb-2">
                      <dt className="text-sm font-medium text-gray-500">
                        Weight
                      </dt>
                      <dd className="text-base text-gray-900">
                        {product.weight || "Lightweight"}
                      </dd>
                    </div>
                    <div className="border-b border-gray-200 pb-2">
                      <dt className="text-sm font-medium text-gray-500">
                        Warranty
                      </dt>
                      <dd className="text-base text-gray-900">2 Years</dd>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">
                    Customer Reviews
                  </h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-3xl font-bold text-yellow-500">
                      {calculateAverageRating()}
                    </span>
                    <div className="flex items-center">
                      {[...Array(5)].map((_, i) => (
                        <FiStar
                          key={i}
                          size={20}
                          className={
                            i < Math.floor(calculateAverageRating())
                              ? "text-yellow-400 fill-current"
                              : "text-gray-300"
                          }
                        />
                      ))}
                    </div>
                    <span className="text-gray-600">
                      ({reviews.length} reviews)
                    </span>
                  </div>
                </div>

                {/* Add Review Form
                {user && (
                  <div className="bg-gray-50 rounded-xl p-6 mb-8">
                    <h4 className="text-lg font-semibold text-gray-900 mb-4">
                      Write a Review
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Rating
                        </label>
                        <div className="flex items-center space-x-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <button
                              key={star}
                              onClick={() =>
                                setNewReview({ ...newReview, rating: star })
                              }
                              className={
                                star <= newReview.rating
                                  ? "text-yellow-400"
                                  : "text-gray-300"
                              }
                            >
                              <FiStar
                                size={24}
                                className={
                                  star <= newReview.rating ? "fill-current" : ""
                                }
                              />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Your Review
                        </label>
                        <textarea
                          value={newReview.comment}
                          onChange={(e) =>
                            setNewReview({
                              ...newReview,
                              comment: e.target.value,
                            })
                          }
                          className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          rows="4"
                          placeholder="Share your experience with this product..."
                        />
                      </div>
                      <button
                        onClick={submitReview}
                        disabled={isSubmittingReview}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                      >
                        {isSubmittingReview ? "Submitting..." : "Submit Review"}
                      </button>
                    </div>
                  </div>
                )} */}

                {/* Reviews List */}
                <div className="space-y-6">
                  {reviews.length === 0 ? (
                    <div className="text-center py-12">
                      <FiMessageSquare
                        className="mx-auto text-gray-400 mb-4"
                        size={48}
                      />
                      <p className="text-gray-500">
                        No reviews yet. Be the first to review this product!
                      </p>
                    </div>
                  ) : (
                    reviews.map((review) => (
                      <div
                        key={review.id}
                        className="border-b border-gray-200 pb-6 last:border-b-0"
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h5 className="font-semibold text-gray-900">
                              {review.userName}
                            </h5>
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <FiStar
                                    key={i}
                                    size={14}
                                    className={
                                      i < review.rating
                                        ? "text-yellow-400 fill-current"
                                        : "text-gray-300"
                                    }
                                  />
                                ))}
                              </div>
                              <span className="text-sm text-gray-500">
                                {new Date(
                                  review.createdAt
                                ).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                        <p className="text-gray-700 leading-relaxed">
                          {review.comment}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
