import React, { useState, useEffect } from "react";
import {
  FiMessageCircle,
  FiMail,
  FiCalendar,
  FiUser,
  FiCheck,
  FiClock,
  FiArrowRight,
  FiRefreshCw,
  FiSend,
  FiEye,
  FiChevronDown,
  FiChevronUp,
} from "react-icons/fi";
import { toast } from "react-toastify";
import {
  collection,
  query,
  where,
  getDocs,
  orderBy,
  addDoc,
} from "firebase/firestore";
import { db, auth, onAuthStateChanged } from "../firebase";

const Messages = () => {
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedConversations, setExpandedConversations] = useState({});
  const [newMessage, setNewMessage] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchMessages(currentUser.email);
      } else {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchMessages = async (userEmail) => {
    try {
      setLoading(true);

      // Fetch user's contact requests
      const contactsQuery = query(
        collection(db, "contact_requests"),
        where("email", "==", userEmail),
        orderBy("createdAt", "desc")
      );
      const contactsSnapshot = await getDocs(contactsQuery);
      const contacts = contactsSnapshot.docs.map((doc) => ({
        id: doc.id,
        type: "contact_request",
        ...doc.data(),
      }));

      // Fetch admin replies to user's messages
      const repliesQuery = query(
        collection(db, "contact_replies"),
        where("customerEmail", "==", userEmail),
        orderBy("sentAt", "asc")
      );
      const repliesSnapshot = await getDocs(repliesQuery);
      const replies = repliesSnapshot.docs.map((doc) => ({
        id: doc.id,
        type: "admin_reply",
        ...doc.data(),
      }));

      // Group conversations by contact request
      const conversationsMap = {};

      // Add contact requests
      contacts.forEach((contact) => {
        conversationsMap[contact.id] = {
          id: contact.id,
          subject: contact.subject || "General Inquiry",
          status: contact.status,
          replied: contact.replied,
          createdAt: contact.createdAt,
          lastActivity: contact.updatedAt || contact.createdAt,
          messages: [
            {
              id: contact.id,
              type: "user_message",
              content: contact.message,
              timestamp: contact.createdAt,
              sender: "You",
              senderType: "user",
            },
          ],
        };
      });

      // Add admin replies to respective conversations
      replies.forEach((reply) => {
        if (conversationsMap[reply.contactId]) {
          conversationsMap[reply.contactId].messages.push({
            id: reply.id,
            type: "admin_reply",
            content: reply.replyMessage,
            timestamp: reply.sentAt,
            sender: "Support Team",
            senderType: "admin",
          });
          // Update last activity
          conversationsMap[reply.contactId].lastActivity = reply.sentAt;
          conversationsMap[reply.contactId].replied = true;
        }
      });

      // Convert to array and sort by last activity
      const conversationsArray = Object.values(conversationsMap).sort(
        (a, b) => new Date(b.lastActivity) - new Date(a.lastActivity)
      );

      // Sort messages within each conversation
      conversationsArray.forEach((conversation) => {
        conversation.messages.sort(
          (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
        );
      });

      setConversations(conversationsArray);
    } catch (error) {
      console.error("Error fetching messages:", error);
      toast.error("Failed to load messages");
    } finally {
      setLoading(false);
    }
  };

  const sendNewMessage = async () => {
    if (!newMessage.trim()) {
      toast.error("Please enter a message");
      return;
    }

    if (!user) {
      toast.error("Please login to send messages");
      return;
    }

    setSendingMessage(true);

    try {
      // Create new contact request
      await addDoc(collection(db, "contact_requests"), {
        name: user.displayName || user.email.split("@")[0],
        email: user.email,
        subject: "Follow-up Message",
        message: newMessage.trim(),
        createdAt: new Date().toISOString(),
        status: "new",
        replied: false,
      });

      toast.success("Message sent successfully!");
      setNewMessage("");

      // Refresh messages
      fetchMessages(user.email);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message");
    } finally {
      setSendingMessage(false);
    }
  };

  const toggleConversation = (conversationId) => {
    setExpandedConversations((prev) => ({
      ...prev,
      [conversationId]: !prev[conversationId],
    }));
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
        return <FiMessageCircle className="text-gray-500" size={16} />;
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

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);

    if (diffInHours < 24) {
      return date.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    } else if (diffInHours < 48) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center space-x-2">
            <FiMessageCircle className="text-blue-600" />
            <span>Messages</span>
          </h2>
          <p className="text-gray-600 mt-1">
            Your conversations with our support team
          </p>
        </div>
        <button
          onClick={() => fetchMessages(user?.email)}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <FiRefreshCw size={16} />
          <span>Refresh</span>
        </button>
      </div>

      {/* New Message Section */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <FiSend className="text-blue-600" />
          <span>Send New Message</span>
        </h3>
        <div className="space-y-4">
          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type your message to our support team..."
            className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            rows="4"
          />
          <div className="flex justify-end">
            <button
              onClick={sendNewMessage}
              disabled={sendingMessage || !newMessage.trim()}
              className="flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sendingMessage ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <FiSend size={16} />
                  <span>Send Message</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Conversations */}
      {conversations.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
          <FiMessageCircle size={64} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            No Messages Yet
          </h3>
          <p className="text-gray-500 mb-6">
            You haven't sent any messages to our support team yet.
          </p>
          <p className="text-gray-400 text-sm">
            Use the form above to start a conversation with our support team.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {conversations.map((conversation) => {
            const isExpanded = expandedConversations[conversation.id];
            const hasReply = conversation.replied;
            const lastMessage =
              conversation.messages[conversation.messages.length - 1];

            return (
              <div
                key={conversation.id}
                className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300"
              >
                {/* Conversation Header */}
                <div
                  className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => toggleConversation(conversation.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {conversation.subject}
                        </h3>
                        <span
                          className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(
                            conversation.status
                          )}`}
                        >
                          {getStatusIcon(conversation.status)}
                          <span>
                            {(conversation.status || "new").toUpperCase()}
                          </span>
                        </span>
                        {hasReply && (
                          <span className="inline-flex items-center space-x-1 px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                            <FiCheck size={12} />
                            <span>Replied</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <FiCalendar size={14} />
                          <span>
                            Started{" "}
                            {new Date(
                              conversation.createdAt
                            ).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FiClock size={14} />
                          <span>
                            Last activity:{" "}
                            {formatTimestamp(conversation.lastActivity)}
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <FiMessageCircle size={14} />
                          <span>{conversation.messages.length} messages</span>
                        </div>
                      </div>

                      {/* Preview of last message */}
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-xs font-medium text-gray-500">
                            {lastMessage.senderType === "admin"
                              ? "Support Team:"
                              : "You:"}
                          </span>
                        </div>
                        <p className="text-sm text-gray-700 line-clamp-2">
                          {lastMessage.content}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 ml-4">
                      {isExpanded ? (
                        <FiChevronUp className="text-gray-400" size={24} />
                      ) : (
                        <FiChevronDown className="text-gray-400" size={24} />
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded Conversation */}
                {isExpanded && (
                  <div className="border-t border-gray-200 bg-gray-50">
                    <div className="p-6">
                      <h4 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                        <FiMessageCircle size={18} />
                        <span>Conversation History</span>
                      </h4>

                      <div className="space-y-4">
                        {conversation.messages.map((message, index) => (
                          <div
                            key={message.id}
                            className={`flex ${
                              message.senderType === "admin"
                                ? "justify-start"
                                : "justify-end"
                            }`}
                          >
                            <div
                              className={`max-w-[80%] rounded-lg p-4 ${
                                message.senderType === "admin"
                                  ? "bg-white border border-gray-200 shadow-sm"
                                  : "bg-blue-600 text-white"
                              }`}
                            >
                              <div className="flex items-center space-x-2 mb-2">
                                <div
                                  className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                    message.senderType === "admin"
                                      ? "bg-green-100 text-green-600"
                                      : "bg-blue-500 text-white"
                                  }`}
                                >
                                  {message.senderType === "admin" ? (
                                    <FiUser size={12} />
                                  ) : (
                                    <FiMail size={12} />
                                  )}
                                </div>
                                <span
                                  className={`text-xs font-medium ${
                                    message.senderType === "admin"
                                      ? "text-gray-600"
                                      : "text-blue-100"
                                  }`}
                                >
                                  {message.sender}
                                </span>
                                <span
                                  className={`text-xs ${
                                    message.senderType === "admin"
                                      ? "text-gray-500"
                                      : "text-blue-200"
                                  }`}
                                >
                                  {formatTimestamp(message.timestamp)}
                                </span>
                              </div>
                              <p
                                className={`text-sm leading-relaxed ${
                                  message.senderType === "admin"
                                    ? "text-gray-700"
                                    : "text-white"
                                }`}
                              >
                                {message.content}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Conversation Actions */}
                      <div className="mt-6 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="text-sm text-gray-600">
                            {conversation.status === "resolved" ? (
                              <span className="flex items-center space-x-1 text-green-600">
                                <FiCheck size={14} />
                                <span>This conversation has been resolved</span>
                              </span>
                            ) : (
                              <span className="flex items-center space-x-1">
                                <FiClock size={14} />
                                <span>
                                  {hasReply
                                    ? "Our team has replied to your message"
                                    : "Waiting for response from our support team"}
                                </span>
                              </span>
                            )}
                          </div>

                          {conversation.status !== "resolved" && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // Scroll to new message form
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 font-medium px-3 py-1 rounded-lg hover:bg-blue-50 transition-colors"
                            >
                              <FiArrowRight size={14} />
                              <span>Continue Conversation</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Help Text */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
        <div className="flex items-start space-x-3">
          <FiMessageCircle className="text-blue-600 mt-0.5" size={16} />
          <div>
            <h4 className="text-sm font-medium text-blue-900 mb-1">
              How messaging works
            </h4>
            <p className="text-sm text-blue-700">
              Send messages to our support team and we'll reply within 24 hours.
              All your conversations are saved here so you can easily track the
              progress of your inquiries and find previous responses.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Messages;
