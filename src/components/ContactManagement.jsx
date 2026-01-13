import React, { useState, useEffect } from "react";
import {
  FiMail,
  FiUser,
  FiCalendar,
  FiSearch,
  FiFilter,
  FiEye,
  FiCheck,
  FiClock,
  FiMessageSquare,
  FiSend,
  FiX,
  FiExternalLink,
} from "react-icons/fi";
import { toast } from "react-toastify";
import {
  collection,
  getDocs,
  updateDoc,
  doc,
  query,
  orderBy,
  addDoc,
} from "firebase/firestore";
import { db } from "../firebase";

const ContactManagement = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedContact, setSelectedContact] = useState(null);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    try {
      setLoading(true);
      const contactsQuery = query(
        collection(db, "contact_requests"),
        orderBy("createdAt", "desc")
      );
      const contactsSnapshot = await getDocs(contactsQuery);
      const contactsList = contactsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setContacts(contactsList);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      toast.error("Failed to fetch contact requests");
    } finally {
      setLoading(false);
    }
  };

  const updateContactStatus = async (contactId, newStatus) => {
    try {
      const contactRef = doc(db, "contact_requests", contactId);
      await updateDoc(contactRef, {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      });

      setContacts((prevContacts) =>
        prevContacts.map((contact) =>
          contact.id === contactId
            ? {
                ...contact,
                status: newStatus,
                updatedAt: new Date().toISOString(),
              }
            : contact
        )
      );

      toast.success(`Contact marked as ${newStatus}`);
    } catch (error) {
      console.error("Error updating contact status:", error);
      toast.error("Failed to update contact status");
    }
  };

  const sendReply = async () => {
    if (!replyMessage.trim()) {
      toast.error("Please enter a reply message");
      return;
    }

    setSendingReply(true);
    try {
      // In a real implementation, you would integrate with an email service
      // For now, we'll just log the reply and mark as replied
      await addDoc(collection(db, "contact_replies"), {
        contactId: selectedContact.id,
        customerEmail: selectedContact.email,
        customerName: selectedContact.name,
        originalSubject: selectedContact.subject,
        replyMessage: replyMessage.trim(),
        sentAt: new Date().toISOString(),
        sentBy: "admin", // In real app, use current admin user
      });

      // Update the contact as replied
      await updateDoc(doc(db, "contact_requests", selectedContact.id), {
        replied: true,
        repliedAt: new Date().toISOString(),
        status: "resolved",
        updatedAt: new Date().toISOString(),
      });

      // Update local state
      setContacts((prevContacts) =>
        prevContacts.map((contact) =>
          contact.id === selectedContact.id
            ? {
                ...contact,
                replied: true,
                repliedAt: new Date().toISOString(),
                status: "resolved",
                updatedAt: new Date().toISOString(),
              }
            : contact
        )
      );

      toast.success("Reply sent successfully!");
      setShowReplyModal(false);
      setReplyMessage("");
      setSelectedContact(null);
    } catch (error) {
      console.error("Error sending reply:", error);
      toast.error("Failed to send reply");
    } finally {
      setSendingReply(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "new":
        return <FiClock className="text-orange-500" size={16} />;
      case "in_progress":
        return <FiEye className="text-blue-500" size={16} />;
      case "resolved":
        return <FiCheck className="text-green-500" size={16} />;
      default:
        return <FiMessageSquare className="text-gray-500" size={16} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "new":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "in_progress":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "resolved":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const filteredContacts = contacts.filter((contact) => {
    const matchesSearch =
      contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contact.message?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || contact.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStats = () => {
    const total = contacts.length;
    const newRequests = contacts.filter((c) => c.status === "new").length;
    const inProgress = contacts.filter(
      (c) => c.status === "in_progress"
    ).length;
    const resolved = contacts.filter((c) => c.status === "resolved").length;
    const replied = contacts.filter((c) => c.replied).length;

    return { total, newRequests, inProgress, resolved, replied };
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
          Contact Management
        </h2>
        <p className="text-gray-600">
          Manage customer inquiries and support requests
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">
                Total Requests
              </p>
              <p className="text-3xl font-bold">{stats.total}</p>
            </div>
            <FiMessageSquare size={32} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">New</p>
              <p className="text-3xl font-bold">{stats.newRequests}</p>
            </div>
            <FiClock size={32} className="text-orange-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">In Progress</p>
              <p className="text-3xl font-bold">{stats.inProgress}</p>
            </div>
            <FiEye size={32} className="text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Resolved</p>
              <p className="text-3xl font-bold">{stats.resolved}</p>
            </div>
            <FiCheck size={32} className="text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Replied</p>
              <p className="text-3xl font-bold">{stats.replied}</p>
            </div>
            <FiSend size={32} className="text-purple-200" />
          </div>
        </div>
      </div>

      {/* Filters and Search */}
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
                placeholder="Search contacts..."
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
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div className="text-sm text-gray-600">
            Showing {filteredContacts.length} of {contacts.length} contacts
          </div>
        </div>
      </div>

      {/* Contacts List */}
      {filteredContacts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
          <FiMessageSquare size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Contact Requests Found
          </h3>
          <p className="text-gray-500">
            No contact requests match your current filters
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredContacts.map((contact) => (
            <div
              key={contact.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-lg transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <FiUser className="text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-900">
                      {contact.name}
                    </h3>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <FiMail size={14} />
                        <span>{contact.email}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <FiCalendar size={14} />
                        <span>
                          {new Date(contact.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span
                    className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(
                      contact.status
                    )}`}
                  >
                    {getStatusIcon(contact.status)}
                    <span>{(contact.status || "new").toUpperCase()}</span>
                  </span>

                  {contact.replied && (
                    <span className="inline-flex items-center space-x-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                      <FiCheck size={12} />
                      <span>Replied</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Contact Details */}
              <div className="mb-4">
                <h4 className="font-medium text-gray-900 mb-2">
                  Subject: {contact.subject || "General Inquiry"}
                </h4>
                <p className="text-gray-700 leading-relaxed">
                  {contact.message}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  {contact.status === "new" && (
                    <button
                      onClick={() =>
                        updateContactStatus(contact.id, "in_progress")
                      }
                      className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <FiEye size={14} />
                      <span>Mark In Progress</span>
                    </button>
                  )}

                  {contact.status === "in_progress" && (
                    <button
                      onClick={() =>
                        updateContactStatus(contact.id, "resolved")
                      }
                      className="flex items-center space-x-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                    >
                      <FiCheck size={14} />
                      <span>Mark Resolved</span>
                    </button>
                  )}
                </div>

                <div className="flex space-x-2">
                  <a
                    href={`mailto:${contact.email}?subject=Re: ${
                      contact.subject || "Your Inquiry"
                    }&body=Hello ${
                      contact.name
                    },%0D%0A%0D%0AThank you for contacting ShopNex...`}
                    className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 px-4 py-2 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <FiExternalLink size={14} />
                    <span>Email Client</span>
                  </a>

                  <button
                    onClick={() => {
                      setSelectedContact(contact);
                      setShowReplyModal(true);
                      setReplyMessage(
                        `Hello ${contact.name},\n\nThank you for contacting ShopNex. `
                      );
                    }}
                    className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    <FiSend size={14} />
                    <span>Quick Reply</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reply Modal */}
      {showReplyModal && selectedContact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-gray-900">
                  Reply to {selectedContact.name}
                </h3>
                <button
                  onClick={() => {
                    setShowReplyModal(false);
                    setSelectedContact(null);
                    setReplyMessage("");
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <FiX size={24} />
                </button>
              </div>
            </div>

            <div className="p-6">
              {/* Original Message */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">
                  Original Message:
                </h4>
                <p className="text-gray-700 text-sm">
                  <strong>Subject:</strong>{" "}
                  {selectedContact.subject || "General Inquiry"}
                </p>
                <p className="text-gray-700 text-sm mt-2">
                  {selectedContact.message}
                </p>
              </div>

              {/* Reply Form */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Your Reply
                </label>
                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="10"
                  placeholder="Type your reply here..."
                />
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-4">
                <button
                  onClick={() => {
                    setShowReplyModal(false);
                    setSelectedContact(null);
                    setReplyMessage("");
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={sendReply}
                  disabled={sendingReply}
                  className="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {sendingReply ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <FiSend size={16} />
                      <span>Send Reply</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactManagement;
