import React, { useState } from "react";
import {
  FiFacebook,
  FiTwitter,
  FiInstagram,
  FiMail,
  FiPhone,
  FiMapPin,
  FiSend,
  FiMessageCircle,
  FiHelpCircle,
  FiChevronRight,
  FiCheck,
  FiLoader,
} from "react-icons/fi";
import { addDoc, collection, db } from "../firebase";
import { toast } from "react-toastify";

const Footer = () => {
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleContactSubmit = async (e) => {
    e.preventDefault();

    if (
      !contactForm.name.trim() ||
      !contactForm.email.trim() ||
      !contactForm.message.trim()
    ) {
      toast.error("Please fill in all required fields.");
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactForm.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Store contact request in Firebase
      await addDoc(collection(db, "contact_requests"), {
        name: contactForm.name.trim(),
        email: contactForm.email.trim(),
        subject: contactForm.subject.trim() || "General Inquiry",
        message: contactForm.message.trim(),
        createdAt: new Date().toISOString(),
        status: "new",
        replied: false,
      });

      setIsSubmitted(true);
      toast.success(
        "Thank you for contacting us! We'll get back to you within 24 hours."
      );

      // Reset form after successful submission
      setContactForm({ name: "", email: "", subject: "", message: "" });

      // Reset submitted state after 5 seconds
      setTimeout(() => {
        setIsSubmitted(false);
      }, 5000);
    } catch (error) {
      console.error("Error submitting contact request:", error);
      toast.error("Failed to send message. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setContactForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="mb-6">
              <h2 className="text-3xl font-bold mb-4 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                ShopNex
              </h2>
              <p className="text-gray-400 leading-relaxed">
                Your premium destination for quality products. We're committed
                to providing exceptional shopping experiences with the world's
                finest brands.
              </p>
            </div>

            {/* Social Media */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Follow Us</h3>
              <div className="flex space-x-4">
                <a
                  href="#"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-purple-600 transition-all duration-300 group"
                >
                  <FiFacebook size={18} className="group-hover:text-white" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-blue-400 transition-all duration-300 group"
                >
                  <FiTwitter size={18} className="group-hover:text-white" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-pink-600 transition-all duration-300 group"
                >
                  <FiInstagram size={18} className="group-hover:text-white" />
                </a>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-6">Quick Links</h3>
            <ul className="space-y-3">
              {[
                { label: "Shop All", href: "/shop" },
                { label: "About Us", href: "#" },
                { label: "Contact", href: "#contact" },
                { label: "Track Order", href: "/orders" },
                { label: "Size Guide", href: "#" },
                { label: "Shipping Info", href: "#" },
              ].map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors duration-300 flex items-center group"
                  >
                    <FiChevronRight
                      size={14}
                      className="mr-2 group-hover:translate-x-1 transition-transform"
                    />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="text-lg font-semibold mb-6">Customer Service</h3>
            <ul className="space-y-3">
              {[
                { label: "FAQ", href: "/faq", icon: FiHelpCircle },
                {
                  label: "Support Center",
                  href: "#support",
                  icon: FiMessageCircle,
                },
                { label: "Returns & Exchanges", href: "#returns" },
                { label: "Privacy Policy", href: "#privacy" },
                { label: "Terms of Service", href: "#terms" },
                { label: "Warranty", href: "#warranty" },
              ].map((link, index) => (
                <li key={index}>
                  <a
                    href={link.href}
                    className="text-gray-400 hover:text-white transition-colors duration-300 flex items-center group"
                  >
                    {link.icon && <link.icon size={14} className="mr-2" />}
                    <FiChevronRight
                      size={14}
                      className="mr-2 group-hover:translate-x-1 transition-transform"
                    />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Support */}
          <div>
            <h3 className="text-lg font-semibold mb-6">Contact Support</h3>

            {/* Contact Info */}
            <div className="space-y-4 mb-6">
              <div className="flex items-center space-x-3 text-gray-400">
                <FiMail size={16} className="text-purple-400" />
                <div>
                  <p className="text-white font-medium">Email Support</p>
                  <a
                    href="mailto:support@shopnex.com"
                    className="hover:text-white transition-colors"
                  >
                    support@shopnex.com
                  </a>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-gray-400">
                <FiPhone size={16} className="text-green-400" />
                <div>
                  <p className="text-white font-medium">Phone Support</p>
                  <a
                    href="tel:+1-800-SHOPNEX"
                    className="hover:text-white transition-colors"
                  >
                    +1 (800) SHOP-NEX
                  </a>
                </div>
              </div>
            </div>

            {/* Quick Contact Form */}
            {isSubmitted ? (
              <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-6 text-center">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiCheck className="text-white" size={24} />
                </div>
                <h4 className="text-green-400 font-semibold mb-2">
                  Message Sent!
                </h4>
                <p className="text-green-300 text-sm">
                  Thank you for contacting us. We'll respond within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-3">
                <input
                  type="text"
                  name="name"
                  placeholder="Your Name *"
                  value={contactForm.name}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:bg-white/15 transition-all"
                  required
                  disabled={isSubmitting}
                />

                <input
                  type="email"
                  name="email"
                  placeholder="Your Email *"
                  value={contactForm.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:bg-white/15 transition-all"
                  required
                  disabled={isSubmitting}
                />

                <input
                  type="text"
                  name="subject"
                  placeholder="Subject (Optional)"
                  value={contactForm.subject}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:bg-white/15 transition-all"
                  disabled={isSubmitting}
                />

                <textarea
                  name="message"
                  placeholder="Your Message *"
                  value={contactForm.message}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-400 focus:bg-white/15 transition-all resize-none"
                  required
                  disabled={isSubmitting}
                />

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-2 px-4 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <FiLoader className="animate-spin" size={16} />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <FiSend size={16} />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="container mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              © {new Date().getFullYear()} ShopNex. All rights reserved. Built
              with ❤️ for amazing shopping experiences.
            </p>

            <div className="flex items-center space-x-6 text-sm">
              <a
                href="#privacy"
                className="text-gray-400 hover:text-white transition-colors"
              >
                Privacy Policy
              </a>
              <a
                href="#terms"
                className="text-gray-400 hover:text-white transition-colors"
              >
                Terms of Service
              </a>
              <a
                href="#cookies"
                className="text-gray-400 hover:text-white transition-colors"
              >
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
