import React, { useState } from "react";
import {
  FiX,
  FiUpload,
  FiImage,
  FiTag,
  FiDollarSign,
  FiFileText,
  FiPackage,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { addDoc, collection, db } from "../firebase";

const AddProductForm = ({ onSuccess, onCancel }) => {
  const [productData, setProductData] = useState({
    name: "",
    price: "",
    category: "",
    description: "",
    fullDescription: "",
    inventory: "",
    material: "",
    color: "",
    dimensions: "",
    weight: "",
    brand: "",
    model: "",
  });
  const [imageFile, setImageFile] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(1);

  // Cloudinary configuration
  const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const CLOUDINARY_UPLOAD_PRESET = import.meta.env
    .VITE_CLOUDINARY_UPLOAD_PRESET;

  // Expanded product categories for general marketplace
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProductData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const uploadImageToCloudinary = async (file) => {
    if (!file) return null;

    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) {
      throw new Error("Cloudinary configuration is missing.");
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

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size should be less than 5MB");
        return;
      }
      setImageFile(file);
    }
  };

  const validateStep1 = () => {
    if (!productData.name.trim()) {
      toast.error("Product name is required");
      return false;
    }
    if (!productData.price || parseFloat(productData.price) <= 0) {
      toast.error("Valid product price is required");
      return false;
    }
    if (!productData.category) {
      toast.error("Product category is required");
      return false;
    }
    if (!productData.description.trim()) {
      toast.error("Product description is required");
      return false;
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handleSubmit = async () => {
    try {
      setIsSaving(true);

      let imageUrl = "";
      if (imageFile) {
        imageUrl = await uploadImageToCloudinary(imageFile);
      }

      const finalProductData = {
        name: productData.name.trim(),
        price: parseFloat(productData.price),
        image: imageUrl,
        category: productData.category,
        description: productData.description.trim(),
        fullDescription:
          productData.fullDescription.trim() || productData.description.trim(),
        material: productData.material.trim(),
        inventory: productData.inventory.trim(),
        color: productData.color.trim(),
        dimensions: productData.dimensions.trim(),
        weight: productData.weight.trim(),
        brand: productData.brand.trim(),
        model: productData.model.trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, "products"), finalProductData);
      console.log("Product added with ID:", docRef.id);

      toast.success("Product added successfully!");
      onSuccess();
    } catch (error) {
      console.error("Error adding product:", error);
      toast.error(`Failed to add product: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold text-white">Add New Product</h3>
            <p className="text-blue-100 text-sm">
              Create a new product for your marketplace
            </p>
          </div>
          <button
            onClick={onCancel}
            className="text-white hover:bg-white hover:bg-opacity-20 p-2 rounded-lg transition-colors"
          >
            <FiX size={24} />
          </button>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex items-center justify-center">
          <div className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 1
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              1
            </div>
            <div
              className={`w-16 h-1 ${
                currentStep >= 2 ? "bg-blue-600" : "bg-gray-200"
              }`}
            ></div>
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                currentStep >= 2
                  ? "bg-blue-600 text-white"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              2
            </div>
          </div>
        </div>
        <div className="flex justify-between mt-2 text-sm">
          <span
            className={
              currentStep >= 1 ? "text-blue-600 font-medium" : "text-gray-500"
            }
          >
            Basic Info
          </span>
          <span
            className={
              currentStep >= 2 ? "text-blue-600 font-medium" : "text-gray-500"
            }
          >
            Details & Media
          </span>
        </div>
      </div>

      {/* Upload Progress */}
      {isUploading && (
        <div className="mx-6 mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl">
          <div className="flex items-center mb-2 text-blue-700">
            <FiUpload className="mr-2" />
            Uploading image... {uploadProgress}%
          </div>
          <div className="w-full bg-blue-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
        </div>
      )}

      <div className="p-6">
        {/* Step 1: Basic Information */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiTag className="inline mr-2" />
                  Product Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={productData.name}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter product name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <FiDollarSign className="inline mr-2" />
                  Price *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                    $
                  </span>
                  <input
                    type="number"
                    name="price"
                    step="0.01"
                    min="0"
                    value={productData.price}
                    onChange={handleInputChange}
                    className="w-full pl-8 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FiPackage className="inline mr-2" />
                Category *
              </label>
              <select
                name="category"
                value={productData.category}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="">Select a category</option>
                {productCategories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Brand
                </label>
                <input
                  type="text"
                  name="brand"
                  value={productData.brand}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Apple, Nike, Samsung"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Model
                </label>
                <input
                  type="text"
                  name="model"
                  value={productData.model}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., iPhone 15, Air Max 90"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FiFileText className="inline mr-2" />
                Short Description *
              </label>
              <textarea
                name="description"
                value={productData.description}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Brief description of the product (appears on product cards)"
                rows="3"
                required
              />
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleNextStep}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                Next: Details & Media →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Details & Media */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FiFileText className="inline mr-2" />
                Full Description
              </label>
              <textarea
                name="fullDescription"
                value={productData.fullDescription}
                onChange={handleInputChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Detailed description for the product page"
                rows="4"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Material
                </label>
                <input
                  type="text"
                  name="material"
                  value={productData.material}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Cotton, Plastic, Metal, Wood"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Color
                </label>
                <input
                  type="text"
                  name="color"
                  value={productData.color}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Black, Blue, Red, Multi-color"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dimensions
                </label>
                <input
                  type="text"
                  name="dimensions"
                  value={productData.dimensions}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 20cm x 15cm x 5cm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Inventory Count:
                </label>
                <input
                  type="text"
                  name="inventory"
                  value={productData.inventory}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., 1, 50, 200"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FiImage className="inline mr-2" />
                Product Image
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center justify-center text-center"
                >
                  <FiUpload className="text-gray-400 mb-2" size={32} />
                  <p className="text-gray-600 font-medium">
                    Click to upload image
                  </p>
                  <p className="text-gray-400 text-sm">PNG, JPG up to 5MB</p>
                </label>

                {imageFile && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-green-700 font-medium text-sm">
                      Selected file:
                    </p>
                    <p className="text-green-600 text-sm">{imageFile.name}</p>
                    <p className="text-green-500 text-xs">
                      Size: {(imageFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <button
                onClick={() => setCurrentStep(1)}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                ← Back
              </button>

              <button
                onClick={handleSubmit}
                disabled={isSaving || isUploading}
                className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {isSaving ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Adding Product...</span>
                  </>
                ) : (
                  <>
                    <FiPackage size={16} />
                    <span>Add Product</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddProductForm;
