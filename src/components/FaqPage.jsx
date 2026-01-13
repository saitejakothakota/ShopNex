import React, { useState, useEffect } from "react";
import {
  FiSearch,
  FiChevronDown,
  FiChevronUp,
  FiHelpCircle,
  FiShoppingBag,
  FiTruck,
  FiRefreshCw,
  FiUser,
  FiCreditCard,
  FiShield,
  FiMessageCircle,
  FiMail,
  FiPhone,
  FiArrowRight,
  FiCheck,
  FiX,
} from "react-icons/fi";

const FaqPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [expandedItems, setExpandedItems] = useState({});
  const [filteredFaqs, setFilteredFaqs] = useState([]);

  const categories = [
    { id: "all", label: "All Questions", icon: FiHelpCircle, color: "blue" },
    { id: "ordering", label: "Ordering", icon: FiShoppingBag, color: "green" },
    { id: "shipping", label: "Shipping", icon: FiTruck, color: "purple" },
    {
      id: "returns",
      label: "Returns & Refunds",
      icon: FiRefreshCw,
      color: "orange",
    },
    { id: "account", label: "Account", icon: FiUser, color: "pink" },
    { id: "payment", label: "Payment", icon: FiCreditCard, color: "indigo" },
    { id: "security", label: "Security", icon: FiShield, color: "red" },
  ];

  const faqData = [
    // Ordering Questions
    {
      id: 1,
      category: "ordering",
      question: "How do I place an order?",
      answer:
        "Placing an order is simple! Browse our products, add items to your cart, and proceed to checkout. You'll need to create an account or log in, then provide your shipping information and payment details. Once you confirm your order, you'll receive an email confirmation with your order details.",
      tags: ["order", "checkout", "purchase", "buy"],
    },
    {
      id: 2,
      category: "ordering",
      question: "Can I modify or cancel my order after placing it?",
      answer:
        "You can modify or cancel your order within 1 hour of placing it, provided it hasn't been processed yet. After 1 hour, orders enter our fulfillment process and cannot be changed. Contact our customer service immediately if you need to make changes.",
      tags: ["modify", "cancel", "change", "order"],
    },
    {
      id: 3,
      category: "ordering",
      question: "Do you offer bulk or wholesale pricing?",
      answer:
        "Yes! We offer special pricing for bulk orders of 50+ items or for wholesale customers. Contact our sales team at wholesale@shopnex.com with your requirements, and we'll provide you with a custom quote and pricing structure.",
      tags: ["bulk", "wholesale", "quantity", "discount"],
    },
    {
      id: 4,
      category: "ordering",
      question: "What if an item is out of stock?",
      answer:
        "If an item is temporarily out of stock, you can sign up for restock notifications on the product page. We'll email you as soon as it's available again. For permanently discontinued items, we'll suggest similar alternatives.",
      tags: ["stock", "availability", "restock", "notification"],
    },

    // Shipping Questions
    {
      id: 5,
      category: "shipping",
      question: "What are your shipping options and costs?",
      answer:
        "We offer several shipping options: Standard (5-7 business days, FREE on orders over $50), Express (2-3 business days, $9.99), and Overnight (1 business day, $19.99). International shipping is available to most countries starting at $15.99.",
      tags: ["shipping", "delivery", "cost", "international", "free"],
    },
    {
      id: 6,
      category: "shipping",
      question: "How can I track my order?",
      answer:
        "Once your order ships, you'll receive a tracking number via email. You can also track your order by logging into your account and visiting the 'My Orders' section. Tracking information is updated in real-time.",
      tags: ["tracking", "order status", "delivery", "shipment"],
    },
    {
      id: 7,
      category: "shipping",
      question: "Do you ship internationally?",
      answer:
        "Yes, we ship to over 100 countries worldwide! International shipping costs vary by destination and weight. Please note that international orders may be subject to customs duties and taxes, which are the customer's responsibility.",
      tags: ["international", "worldwide", "customs", "duties"],
    },
    {
      id: 8,
      category: "shipping",
      question: "What if my package is damaged or lost?",
      answer:
        "We're fully insured for lost or damaged packages. If your package arrives damaged, take photos and contact us within 48 hours. For lost packages, we'll start a trace after the expected delivery date. We'll replace or refund your order promptly.",
      tags: ["damaged", "lost", "insurance", "replacement"],
    },

    // Returns & Refunds
    {
      id: 9,
      category: "returns",
      question: "What is your return policy?",
      answer:
        "We offer a 30-day return policy for most items. Items must be unused, in original packaging, and in sellable condition. Certain items like personalized products, intimate apparel, and perishables cannot be returned. Return shipping is free for defective items.",
      tags: ["return", "policy", "30 days", "refund"],
    },
    {
      id: 10,
      category: "returns",
      question: "How do I initiate a return or refund?",
      answer:
        "Log into your account, go to 'My Orders', find your order, and click 'Request Return' or 'Request Refund'. Follow the prompts to select items and reason. You'll receive return instructions via email. Refunds are processed within 5-7 business days after we receive your return.",
      tags: ["return process", "refund", "how to return"],
    },
    {
      id: 11,
      category: "returns",
      question: "Who pays for return shipping?",
      answer:
        "Return shipping costs depend on the reason: We cover return shipping for defective, damaged, or incorrect items. For other reasons (like changed mind, wrong size), customers are responsible for return shipping costs unless the item was over $100.",
      tags: ["return shipping", "cost", "who pays"],
    },
    {
      id: 12,
      category: "returns",
      question: "How long does it take to process a refund?",
      answer:
        "Once we receive your returned item, refunds are processed within 2-3 business days. Depending on your payment method, it may take 5-10 business days for the refund to appear in your account. You'll receive an email confirmation when the refund is processed.",
      tags: ["refund time", "processing", "how long"],
    },

    // Account Questions
    {
      id: 13,
      category: "account",
      question: "How do I create an account?",
      answer:
        "Click 'Login' in the top right corner, then 'Create Account'. You'll need to provide your name, email, and create a password. You can also create an account during checkout. Having an account allows you to track orders, save favorites, and get exclusive offers.",
      tags: ["create account", "register", "sign up"],
    },
    {
      id: 14,
      category: "account",
      question: "I forgot my password. How do I reset it?",
      answer:
        "On the login page, click 'Forgot Password' and enter your email address. We'll send you a password reset link. Click the link in the email and follow the instructions to create a new password. The reset link expires after 24 hours.",
      tags: ["forgot password", "reset", "login"],
    },
    {
      id: 15,
      category: "account",
      question: "How do I update my account information?",
      answer:
        "Log into your account and go to 'Profile' or 'Account Settings'. Here you can update your personal information, shipping addresses, and communication preferences. Changes are saved automatically.",
      tags: ["update account", "profile", "personal information"],
    },
    {
      id: 16,
      category: "account",
      question: "Can I delete my account?",
      answer:
        "Yes, you can delete your account by contacting customer service. Please note that this action is permanent and cannot be undone. We'll retain necessary information for legal and accounting purposes as required by law.",
      tags: ["delete account", "deactivate", "permanent"],
    },

    // Payment Questions
    {
      id: 17,
      category: "payment",
      question: "What payment methods do you accept?",
      answer:
        "We accept all major credit cards (Visa, MasterCard, American Express), PayPal, Apple Pay, Google Pay, and digital wallets. For orders over $500, we also accept bank transfers. All payments are processed securely with 256-bit SSL encryption.",
      tags: ["payment methods", "credit cards", "paypal", "secure"],
    },
    {
      id: 18,
      category: "payment",
      question: "Is it safe to use my credit card on your website?",
      answer:
        "Absolutely! We use industry-standard SSL encryption and PCI DSS compliance to protect your payment information. We never store your complete credit card details on our servers. All transactions are processed through secure payment gateways.",
      tags: ["secure payment", "credit card safety", "SSL", "encryption"],
    },
    {
      id: 19,
      category: "payment",
      question: "Do you offer payment plans or financing?",
      answer:
        "Yes! We partner with several financing companies to offer flexible payment options. At checkout, you can choose to pay in installments for purchases over $100. Available options include 3, 6, or 12-month plans with competitive rates.",
      tags: ["financing", "payment plans", "installments", "credit"],
    },
    {
      id: 20,
      category: "payment",
      question: "Why was my payment declined?",
      answer:
        "Payment declines can occur for several reasons: insufficient funds, incorrect card information, bank security measures, or expired cards. Check your information and try again. If problems persist, contact your bank or try a different payment method.",
      tags: ["payment declined", "failed payment", "card declined"],
    },

    // Security Questions
    {
      id: 21,
      category: "security",
      question: "How do you protect my personal information?",
      answer:
        "We take privacy seriously. Your personal information is encrypted and stored securely. We never sell your data to third parties. Our privacy policy details exactly how we collect, use, and protect your information. We're GDPR compliant and follow strict data protection standards.",
      tags: ["privacy", "data protection", "personal information", "GDPR"],
    },
    {
      id: 22,
      category: "security",
      question: "How do I report a security concern?",
      answer:
        "If you notice any suspicious activity on your account or have security concerns, contact us immediately at security@shopnex.com or call our security hotline. Change your password immediately and monitor your account for unauthorized activity.",
      tags: ["security", "suspicious activity", "report", "unauthorized"],
    },
    {
      id: 23,
      category: "security",
      question: "Do you use cookies and tracking?",
      answer:
        "Yes, we use cookies to improve your shopping experience, remember your preferences, and provide personalized recommendations. You can manage cookie preferences in your browser settings. We also use analytics to understand how customers use our site to improve it.",
      tags: ["cookies", "tracking", "analytics", "privacy"],
    },
  ];

  useEffect(() => {
    filterFaqs();
  }, [searchTerm, activeCategory]);

  const filterFaqs = () => {
    let filtered = faqData;

    // Filter by category
    if (activeCategory !== "all") {
      filtered = filtered.filter((faq) => faq.category === activeCategory);
    }

    // Filter by search term
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (faq) =>
          faq.question.toLowerCase().includes(searchLower) ||
          faq.answer.toLowerCase().includes(searchLower) ||
          faq.tags.some((tag) => tag.toLowerCase().includes(searchLower))
      );
    }

    setFilteredFaqs(filtered);
  };

  const toggleExpanded = (id) => {
    setExpandedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const getCategoryColor = (color) => {
    const colors = {
      blue: "bg-blue-100 text-blue-800 border-blue-200",
      green: "bg-green-100 text-green-800 border-green-200",
      purple: "bg-purple-100 text-purple-800 border-purple-200",
      orange: "bg-orange-100 text-orange-800 border-orange-200",
      pink: "bg-pink-100 text-pink-800 border-pink-200",
      indigo: "bg-indigo-100 text-indigo-800 border-indigo-200",
      red: "bg-red-100 text-red-800 border-red-200",
    };
    return colors[color] || colors.blue;
  };

  const getActiveButtonColor = (color) => {
    const colors = {
      blue: "bg-blue-600 text-white",
      green: "bg-green-600 text-white",
      purple: "bg-purple-600 text-white",
      orange: "bg-orange-600 text-white",
      pink: "bg-pink-600 text-white",
      indigo: "bg-indigo-600 text-white",
      red: "bg-red-600 text-white",
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <FiHelpCircle className="text-white" size={32} />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Find answers to common questions about shopping, shipping,
              returns, and more. Can't find what you're looking for? Contact our
              support team!
            </p>
          </div>

          {/* Search Bar */}
          <div className="relative mb-8">
            <FiSearch
              className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
              size={20}
            />
            <input
              type="text"
              placeholder="Search for answers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm text-lg"
            />
          </div>

          {/* Category Filter */}
          <div className="mb-8">
            <div className="flex flex-wrap gap-3 justify-center">
              {categories.map((category) => {
                const Icon = category.icon;
                const isActive = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-all duration-300 ${
                      isActive
                        ? getActiveButtonColor(category.color)
                        : "bg-white text-gray-700 border-gray-200 hover:border-gray-300 hover:shadow-sm"
                    }`}
                  >
                    <Icon size={16} />
                    <span className="font-medium">{category.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results Count */}
          <div className="mb-6">
            <p className="text-gray-600 text-center">
              {filteredFaqs.length === 0
                ? "No questions found matching your search."
                : `Showing ${filteredFaqs.length} question${
                    filteredFaqs.length !== 1 ? "s" : ""
                  }`}
              {searchTerm && (
                <span className="ml-1">
                  for "<strong>{searchTerm}</strong>"
                </span>
              )}
            </p>
          </div>

          {/* FAQ Items */}
          <div className="space-y-4 mb-12">
            {filteredFaqs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-xl shadow-sm">
                <FiMessageCircle
                  size={48}
                  className="mx-auto text-gray-400 mb-4"
                />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No results found
                </h3>
                <p className="text-gray-600 mb-6">
                  Try adjusting your search terms or browse by category.
                </p>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setActiveCategory("all");
                  }}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Clear Search
                </button>
              </div>
            ) : (
              filteredFaqs.map((faq) => {
                const isExpanded = expandedItems[faq.id];
                const categoryInfo = categories.find(
                  (cat) => cat.id === faq.category
                );

                return (
                  <div
                    key={faq.id}
                    className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-all duration-300"
                  >
                    <button
                      onClick={() => toggleExpanded(faq.id)}
                      className="w-full p-6 text-left flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium border ${getCategoryColor(
                              categoryInfo?.color
                            )}`}
                          >
                            {categoryInfo?.label}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 pr-4">
                          {faq.question}
                        </h3>
                      </div>
                      <div className="flex-shrink-0">
                        {isExpanded ? (
                          <FiChevronUp className="text-gray-400" size={24} />
                        ) : (
                          <FiChevronDown className="text-gray-400" size={24} />
                        )}
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-6 pb-6 border-t border-gray-100">
                        <div className="pt-4">
                          <p className="text-gray-700 leading-relaxed text-base">
                            {faq.answer}
                          </p>

                          {/* Tags */}
                          <div className="mt-4 flex flex-wrap gap-2">
                            {faq.tags.map((tag, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Contact Support Section */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white text-center">
            <h2 className="text-3xl font-bold mb-4">Still Need Help?</h2>
            <p className="text-blue-100 mb-8 text-lg max-w-2xl mx-auto">
              Our friendly support team is here to help you with any questions
              that aren't covered in our FAQ. We typically respond within 2
              hours during business hours.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {/* Email Support */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <FiMail className="mx-auto mb-4 text-blue-200" size={32} />
                <h3 className="text-xl font-semibold mb-2">Email Support</h3>
                <p className="text-blue-100 text-sm mb-4">
                  Get detailed help via email
                </p>
                <a
                  href="mailto:support@shopnex.com"
                  className="inline-flex items-center space-x-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                >
                  <span>support@shopnex.com</span>
                  <FiArrowRight size={16} />
                </a>
              </div>

              {/* Phone Support */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <FiPhone className="mx-auto mb-4 text-green-300" size={32} />
                <h3 className="text-xl font-semibold mb-2">Phone Support</h3>
                <p className="text-blue-100 text-sm mb-4">
                  Speak with our team directly
                </p>
                <a
                  href="tel:+1-800-SHOPNEX"
                  className="inline-flex items-center space-x-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors font-medium"
                >
                  <span>+1 (800) SHOP-NEX</span>
                  <FiArrowRight size={16} />
                </a>
              </div>

              {/* Live Chat */}
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
                <FiMessageCircle
                  className="mx-auto mb-4 text-purple-300"
                  size={32}
                />
                <h3 className="text-xl font-semibold mb-2">Live Chat</h3>
                <p className="text-blue-100 text-sm mb-4">
                  Chat with us in real-time
                </p>
                <button className="inline-flex items-center space-x-2 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50 transition-colors font-medium">
                  <span>Start Chat</span>
                  <FiArrowRight size={16} />
                </button>
              </div>
            </div>

            {/* Additional Help Links */}
            <div className="mt-8 pt-8 border-t border-white/20">
              <p className="text-blue-100 mb-4">Quick Links:</p>
              <div className="flex flex-wrap justify-center gap-4">
                <a
                  href="/orders"
                  className="text-white hover:text-blue-200 underline"
                >
                  Track Your Order
                </a>
                <a
                  href="/shop"
                  className="text-white hover:text-blue-200 underline"
                >
                  Continue Shopping
                </a>
                <a
                  href="/profile"
                  className="text-white hover:text-blue-200 underline"
                >
                  My Account
                </a>
                <a
                  href="#"
                  className="text-white hover:text-blue-200 underline"
                >
                  Return Policy
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaqPage;
