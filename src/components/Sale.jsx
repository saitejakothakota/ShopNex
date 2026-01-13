import React, { useEffect, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import ProductCard from "./ProductCard";
import { ClipLoader } from "react-spinners";
import { FiTag } from "react-icons/fi";

const Sale = ({ addToCart }) => {
  const [saleProducts, setSaleProducts] = useState([]);
  const [activeSales, setActiveSales] = useState([]);
  const [loading, setLoading] = useState(true);

  // Determine if sale is currently active
  const isSaleActive = (sale) => {
    const now = new Date();
    const start = new Date(sale.startDate);
    const end = new Date(sale.endDate);
    return sale.isActive && now >= start && now <= end;
  };

  useEffect(() => {
    const loadSaleProducts = async () => {
      try {
        setLoading(true);

        // 1️⃣ Get all active sales
        const salesQuery = query(
          collection(db, "sales"),
          where("isActive", "==", true)
        );

        const salesSnapshot = await getDocs(salesQuery);

        const salesList = salesSnapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));

        // 2️⃣ Filter only current active sales (by date)
        const currentSales = salesList.filter((sale) => isSaleActive(sale));
        setActiveSales(currentSales);

        // No active sales → show empty
        if (currentSales.length === 0) {
          setSaleProducts([]);
          return;
        }

        // 3️⃣ Collect productIds from ALL active sales
        const productIds = [
          ...new Set(currentSales.flatMap((sale) => sale.productIds || [])),
        ];

        if (productIds.length === 0) {
          setSaleProducts([]);
          return;
        }

        // 4️⃣ Fetch product docs
        const productDocs = await Promise.all(
          productIds.map(async (productId) => {
            const productRef = doc(db, "products", productId);
            const snap = await getDoc(productRef);
            if (snap.exists()) {
              return { id: snap.id, ...snap.data() };
            }
            return null;
          })
        );

        setSaleProducts(productDocs.filter(Boolean));
      } catch (err) {
        console.error("Error loading sale items:", err);
      } finally {
        setLoading(false);
      }
    };

    loadSaleProducts();
  }, []);

  // Helper to get sale info for each product
  const getSaleInfo = (productId) => {
    for (const sale of activeSales) {
      if (sale.productIds?.includes(productId)) {
        return sale;
      }
    }
    return null;
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <ClipLoader size={45} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-10">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-red-100 text-red-700 font-semibold text-sm">
            <FiTag size={16} className="mr-1" /> On Sale
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mt-4">
            Current Deals & Discounts
          </h1>
          <p className="text-gray-600 mt-2">
            Browse products that are currently on sale. Prices are automatically discounted.
          </p>
        </div>

        {/* No Sale Items */}
        {saleProducts.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-2xl shadow">
            <FiTag size={55} className="text-gray-300 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-800">
              No Active Sales Right Now
            </h2>
            <p className="text-gray-500 mt-1">
              Check back later for great discounts!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            {saleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                addToCart={addToCart}
                saleInfo={getSaleInfo(product.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Sale;
