import React, { useEffect, useState } from "react";
import { collection, getDocs, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase";
import { toast } from "react-toastify";

const NotificationsManagement = () => {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchNotifications = async () => {
        try {
            const snapshot = await getDocs(collection(db, "notifications"));
            const list = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));

            // Sort newest first
            list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            setNotifications(list);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load notifications");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    const updateInventory = async (productId, notificationId) => {
        const newStock = prompt("Enter new inventory value:");

        if (newStock === null || newStock.trim() === "") return;

        try {
            await updateDoc(doc(db, "products", productId), {
                inventory: parseInt(newStock),
            });
            await deleteDoc(doc(db, "notifications", notificationId));

            setNotifications((prev) => prev.filter((n) => n.id !== notificationId));

            toast.success("Inventory updated and Notification removed.");
        } catch (error) {
            console.error(error);
            toast.error("Failed to update inventory");
        }
    };

    if (loading) return <p>Loading...</p>;

    return (
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
            <h2 className="text-2xl font-semibold mb-4">Stock Notifications</h2>

            {notifications.length === 0 ? (
                <p className="text-gray-600">No notifications found</p>
            ) : (
                <div className="space-y-4">
                    {notifications.map((item) => (
                        <div
                            key={item.id}
                            className="p-4 border rounded-lg bg-gray-50 flex justify-between items-center"
                        >
                            <div>
                                <p className="font-semibold text-gray-900">New Stock Request for "{item.productName}"</p>
                                <p className="text-sm text-gray-600">
                                    Requested by: {item.userEmail}
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    {item.createdAt?.toDate
                                        ? item.createdAt.toDate().toLocaleString("en-GB", {
                                            day: "2-digit",
                                            month: "2-digit",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            second: "2-digit",
                                        })
                                        : "Loading..."}

                                </p>
                            </div>

                            <button
                                onClick={() => updateInventory(item.productId, item.id)}
                                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                            >
                                Update Inventory
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default NotificationsManagement;
