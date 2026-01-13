import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  limit,
} from "firebase/firestore";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
} from "firebase/auth";

// Replace with your Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyBJZs3cjda-pQFRPSq-CJtFqzNEMt2JSo4",
  authDomain: "shopnex-a7a23.firebaseapp.com",
  projectId: "shopnex-a7a23",
  storageBucket: "shopnex-a7a23.firebasestorage.app",
  messagingSenderId: "120528702778",
  appId: "1:120528702778:web:ab4a6d3a0d18008f039403",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Helper function to check if user is admin
export const checkAdminStatus = async (email) => {
  try {
    const adminQuery = query(
      collection(db, "admins"),
      where("email", "==", email)
    );
    const adminSnapshot = await getDocs(adminQuery);
    return !adminSnapshot.empty;
  } catch (error) {
    console.error("Error checking admin status:", error);
    return false;
  }
};

// Helper function to get product reviews
export const getProductReviews = async (productId) => {
  try {
    const reviewsQuery = query(
      collection(db, "reviews"),
      where("productId", "==", productId),
      orderBy("createdAt", "desc")
    );
    const reviewsSnapshot = await getDocs(reviewsQuery);
    return reviewsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return [];
  }
};

// Helper function to add a review
export const addProductReview = async (reviewData) => {
  try {
    const docRef = await addDoc(collection(db, "reviews"), {
      ...reviewData,
      createdAt: new Date().toISOString(),
    });
    return docRef.id;
  } catch (error) {
    console.error("Error adding review:", error);
    throw error;
  }
};

// Helper function to get user's wishlist
export const getUserWishlist = async (userEmail) => {
  try {
    const wishlistQuery = query(
      collection(db, "wishlist"),
      where("userEmail", "==", userEmail),
      where("isActive", "==", true)
    );
    const wishlistSnapshot = await getDocs(wishlistQuery);
    return wishlistSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error("Error fetching wishlist:", error);
    return [];
  }
};

// Helper function to toggle wishlist item
export const toggleWishlistItem = async (userEmail, productData) => {
  try {
    const wishlistQuery = query(
      collection(db, "wishlist"),
      where("userEmail", "==", userEmail),
      where("productId", "==", productData.id)
    );
    const querySnapshot = await getDocs(wishlistQuery);

    if (querySnapshot.empty) {
      // Add to wishlist
      await addDoc(collection(db, "wishlist"), {
        userEmail: userEmail,
        productId: productData.id,
        productName: productData.name,
        productPrice: productData.price,
        productImage: productData.image,
        productCategory: productData.category,
        isActive: true,
        createdAt: new Date().toISOString(),
      });
      return true; // Added
    } else {
      // Toggle existing item
      const wishlistDoc = querySnapshot.docs[0];
      const currentStatus = wishlistDoc.data().isActive !== false;

      await updateDoc(doc(db, "wishlist", wishlistDoc.id), {
        isActive: !currentStatus,
        updatedAt: new Date().toISOString(),
      });
      return !currentStatus; // Return new status
    }
  } catch (error) {
    console.error("Error toggling wishlist:", error);
    throw error;
  }
};

// Helper function to get recent orders for analytics
export const getRecentOrders = async (limitCount = 10) => {
  try {
    const ordersQuery = query(
      collection(db, "orders"),
      orderBy("createdAt", "desc"),
      limit(limitCount)
    );
    const ordersSnapshot = await getDocs(ordersQuery);
    return ordersSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error("Error fetching recent orders:", error);
    return [];
  }
};

// Helper function to get user profile
export const getUserProfile = async (userId) => {
  try {
    const userQuery = query(
      collection(db, "users"),
      where("uid", "==", userId)
    );
    const querySnapshot = await getDocs(userQuery);

    if (!querySnapshot.empty) {
      return {
        id: querySnapshot.docs[0].id,
        ...querySnapshot.docs[0].data(),
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching user profile:", error);
    return null;
  }
};

// Helper function to update user profile
export const updateUserProfile = async (userId, profileData) => {
  try {
    const userQuery = query(
      collection(db, "users"),
      where("uid", "==", userId)
    );
    const querySnapshot = await getDocs(userQuery);

    if (!querySnapshot.empty) {
      const userDocRef = doc(db, "users", querySnapshot.docs[0].id);
      await updateDoc(userDocRef, {
        ...profileData,
        updatedAt: new Date().toISOString(),
      });
      return true;
    }
    return false;
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};

export {
  db,
  auth,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  limit,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
};
