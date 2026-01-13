



import React, { useState, useEffect } from "react";
import {
  FiEdit,
  FiPlus,
  FiX,
  FiSave,
  FiTrash2,
  FiImage,
  FiTag,
  FiDollarSign,
} from "react-icons/fi";
import { toast } from "react-toastify";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import AddProductForm from "./AddProductForm";

const ProductManagement = () => {
  const [products, setProducts] = useState([]);
  const [editProductId, setEditProductId] = useState(null);
  const [editProduct, setEditProduct] = useState(null);
  const [editImageFile, setEditImageFile] = useState(null);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [loading, setLoading] = useState(true);

  // Cloudinary configuration (same as AddProductForm)
  const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const CLOUDINARY_UPLOAD_PRESET = import.meta.env
    .VITE_CLOUDINARY_UPLOAD_PRESET;

  // Product categories (keep in sync with AddProductForm)
  const productCategories = [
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

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const productsSnapshot = await getDocs(collection(db, "products"));
      const productsList = productsSnapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setProducts(productsList);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to fetch products");
    } finally {
      setLoading(false);
    }
  };

  const uploadImageToCloudinary = async (file) => {
    if (!file) return null;

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      toast.error("Cloudinary configuration is missing");
      return null;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);

      const uploadUrl = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

      const response = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Upload failed: ${errorText}`);
      }

      const data = await response.json();
      setUploadProgress(100);
      toast.success("Image uploaded successfully!");
      return data.secure_url;
    } catch (error) {
      console.error("Upload error:", error);
      toast.error(`Image upload failed: ${error.message}`);
      throw error;
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(0), 2000);
    }
  };

  const handleEditClick = (product) => {
    setEditProductId(product.id);
    setEditProduct({
      name: product.name || "",
      price: product.price ?? "",
      image: product.image || "",
      category: product.category || "",
      description: product.description || "",
      fullDescription: product.fullDescription || "",
      inventory:
        product.inventory !== undefined && product.inventory !== null
          ? String(product.inventory)
          : "",
      material: product.material || "",
      color: product.color || "",
      dimensions: product.dimensions || "",
      weight: product.weight || "",
      brand: product.brand || "",
      model: product.model || "",
    });
    setEditImageFile(null);
  };

  const handleSaveEdit = async () => {
    if (!editProductId || !editProduct) return;

    if (!editProduct.name.trim()) {
      toast.error("Product name is required");
      return;
    }
    if (!editProduct.price || isNaN(Number(editProduct.price))) {
      toast.error("Valid price is required");
      return;
    }

    try {
      setIsSaving(true);

      let imageUrl = editProduct.image;
      if (editImageFile) {
        imageUrl = await uploadImageToCloudinary(editImageFile);
      }

      const productRef = doc(db, "products", editProductId);
      await updateDoc(productRef, {
        name: editProduct.name.trim(),
        price: parseFloat(editProduct.price),
        image: imageUrl,
        category: editProduct.category,
        description: editProduct.description || "",
        fullDescription: editProduct.fullDescription || "",
        material: editProduct.material || "",
        color: editProduct.color || "",
        dimensions: editProduct.dimensions || "",
        weight: editProduct.weight || "",
        brand: editProduct.brand || "",
        model: editProduct.model || "",
        // ✅ allow admin to update inventory from dashboard
        inventory:
          editProduct.inventory !== ""
            ? String(editProduct.inventory).trim()
            : "",
        updatedAt: new Date().toISOString(),
      });

      toast.success("Product updated successfully!");
      resetEditForm();
      fetchProducts();
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error("Failed to update product");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm("Are you sure you want to delete this product?")) {
      return;
    }

    try {
      await deleteDoc(doc(db, "products", productId));
      toast.success("Product deleted successfully");
      fetchProducts();
    } catch (error) {
      console.error("Error deleting product:", error);
      toast.error("Failed to delete product");
    }
  };

  const resetEditForm = () => {
    setEditProductId(null);
    setEditProduct(null);
    setEditImageFile(null);
  };

  const getCategoryLabel = (categoryValue) => {
    const category = productCategories.find(
      (cat) => cat.value === categoryValue
    );
    return category ? category.label : categoryValue;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            Product Management
          </h2>
          <p className="text-sm text-gray-500">
            Manage your product catalog, pricing and inventory.
          </p>
        </div>
        <button
          onClick={() => setShowAddProduct(true)}
          className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
        >
          <FiPlus className="mr-2" size={18} />
          Add New Product
        </button>
      </div>

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-3xl mx-4">
            <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 bg-gray-50">
                <h3 className="font-semibold text-gray-900 flex items-center">
                  <FiPlus className="mr-2" />
                  Add Product
                </h3>
                <button
                  onClick={() => setShowAddProduct(false)}
                  className="p-1 rounded-full hover:bg-gray-200 text-gray-500"
                >
                  <FiX size={18} />
                </button>
              </div>
              <div className="p-4">
                <AddProductForm
                  onSuccess={() => {
                    setShowAddProduct(false);
                    fetchProducts();
                  }}
                  onCancel={() => setShowAddProduct(false)}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      {products.length === 0 ? (
        <div className="text-center py-10 border border-dashed border-gray-300 rounded-xl bg-gray-50">
          <p className="text-gray-500 mb-4">No products found.</p>
          <button
            onClick={() => setShowAddProduct(true)}
            className="inline-flex items-center px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <FiPlus className="mr-2" size={18} />
            Add your first product
          </button>
        </div>
      ) : (
        <div className="grid gap-4">
          {products.map((product) => {
            const isEditing = editProductId === product.id;
            const displayProduct = isEditing ? editProduct : product;

            return (
              <div
                key={product.id}
                className="flex flex-col md:flex-row gap-4 p-4 bg-white rounded-xl shadow-sm border border-gray-200"
              >
                {/* Image / Upload */}
                <div className="w-full md:w-40 flex-shrink-0">
                  <div className="relative h-40 w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center">
                    {displayProduct?.image ? (
                      <img
                        src={displayProduct.image}
                        alt={displayProduct.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-gray-400 text-xs">
                        <FiImage size={24} />
                        <span className="mt-1">No image</span>
                      </div>
                    )}
                    {isEditing && (
                      <label className="absolute bottom-2 right-2 inline-flex items-center px-2 py-1 rounded-full bg-white/90 text-gray-700 text-xs font-medium shadow cursor-pointer">
                        <FiImage className="mr-1" size={14} />
                        Change
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              setEditImageFile(file);
                              const previewUrl = URL.createObjectURL(file);
                              setEditProduct((prev) =>
                                prev
                                  ? {
                                      ...prev,
                                      image: previewUrl,
                                    }
                                  : prev
                              );
                            }
                          }}
                        />
                      </label>
                    )}
                  </div>
                  {isUploading && (
                    <div className="mt-2 h-1 w-full bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-1 bg-blue-500 transition-all"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="flex-1 min-w-0 space-y-3">
                  {isEditing ? (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={editProduct.name}
                          onChange={(e) =>
                            setEditProduct((prev) => ({
                              ...prev,
                              name: e.target.value,
                            }))
                          }
                          className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Product name"
                        />
                        <div className="relative">
                          <FiDollarSign
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            size={14}
                          />
                          <input
                            type="number"
                            step="0.01"
                            value={editProduct.price}
                            onChange={(e) =>
                              setEditProduct((prev) => ({
                                ...prev,
                                price: e.target.value,
                              }))
                            }
                            className="w-full pl-8 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            placeholder="Price"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Category
                          </label>
                          <div className="relative">
                            <FiTag
                              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                              size={14}
                            />
                            <select
                              value={editProduct.category}
                              onChange={(e) =>
                                setEditProduct((prev) => ({
                                  ...prev,
                                  category: e.target.value,
                                }))
                              }
                              className="w-full pl-8 p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm bg-white"
                            >
                              <option value="">Select category</option>
                              {productCategories.map((cat) => (
                                <option key={cat.value} value={cat.value}>
                                  {cat.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* ✅ Inventory field in edit mode */}
                        <div>
                          <label className="block text-xs font-medium text-gray-600 mb-1">
                            Inventory (stock)
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={editProduct.inventory}
                            onChange={(e) =>
                              setEditProduct((prev) => ({
                                ...prev,
                                inventory: e.target.value,
                              }))
                            }
                            className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                            placeholder="Available units"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={editProduct.brand || ""}
                          onChange={(e) =>
                            setEditProduct((prev) => ({
                              ...prev,
                              brand: e.target.value,
                            }))
                          }
                          className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Brand"
                        />
                        <input
                          type="text"
                          value={editProduct.model || ""}
                          onChange={(e) =>
                            setEditProduct((prev) => ({
                              ...prev,
                              model: e.target.value,
                            }))
                          }
                          className="p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Model"
                        />
                      </div>

                      <textarea
                        value={editProduct.description || ""}
                        onChange={(e) =>
                          setEditProduct((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                        rows={2}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="Short description"
                      />

                      <textarea
                        value={editProduct.fullDescription || ""}
                        onChange={(e) =>
                          setEditProduct((prev) => ({
                            ...prev,
                            fullDescription: e.target.value,
                          }))
                        }
                        rows={3}
                        className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="Full description (optional)"
                      />
                    </>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="text-base font-semibold text-gray-900 truncate">
                            {product.name}
                          </h3>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {getCategoryLabel(product.category)}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="text-base font-bold text-gray-900">
                            ${Number(product.price || 0).toFixed(2)}
                          </div>
                          {/* ✅ Inventory display in read-only mode */}
                          <div className="text-xs text-gray-500 mt-1">
                            Inventory:{" "}
                            <span className="font-semibold">
                              {product.inventory !== undefined &&
                              product.inventory !== null &&
                              String(product.inventory).trim() !== ""
                                ? product.inventory
                                : "N/A"}
                            </span>
                          </div>
                        </div>
                      </div>

                      {product.description && (
                        <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                          {product.description}
                        </p>
                      )}

                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-500">
                        {product.brand && (
                          <span className="px-2 py-0.5 bg-gray-100 rounded-full">
                            Brand: {product.brand}
                          </span>
                        )}
                        {product.model && (
                          <span className="px-2 py-0.5 bg-gray-100 rounded-full">
                            Model: {product.model}
                          </span>
                        )}
                      </div>
                    </>
                  )}

                  {/* Card actions */}
                  <div className="mt-4 flex items-center justify-end gap-2">
                    {isEditing ? (
                      <>
                        <button
                          onClick={resetEditForm}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
                          disabled={isSaving}
                        >
                          <FiX className="mr-1" size={14} />
                          Cancel
                        </button>
                        <button
                          onClick={handleSaveEdit}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300"
                          disabled={isSaving}
                        >
                          <FiSave className="mr-1" size={14} />
                          {isSaving ? "Saving..." : "Save Changes"}
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          onClick={() => handleEditClick(product)}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg border border-blue-200 text-blue-700 bg-blue-50 hover:bg-blue-100"
                        >
                          <FiEdit className="mr-1" size={14} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(product.id)}
                          className="inline-flex items-center px-3 py-1.5 text-xs font-medium rounded-lg border border-red-200 text-red-700 bg-red-50 hover:bg-red-100"
                        >
                          <FiTrash2 className="mr-1" size={14} />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProductManagement;



