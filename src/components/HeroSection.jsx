import React from "react";
import { Link } from "react-router-dom";
import {
  FiShoppingBag,
  FiTruck,
  FiShield,
  FiStar,
  FiArrowRight,
  FiPlay,
  FiZap,
} from "react-icons/fi";

const HeroSection = () => {
  return (
    <div className="relative min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-30">
          <div
            className="h-full w-full"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.4'%3E%3Ccircle cx='30' cy='30' r='1.5'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              backgroundSize: "60px 60px",
            }}
          ></div>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-6 pt-32 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-8rem)]">
          {/* Left Column - Text Content */}
          <div className="space-y-8 animate-fade-in-up">

            {/* Main Heading */}
            <div className="space-y-4">
              <h1 className="text-5xl md:text-7xl font-bold text-white leading-tight">
                Shop the
                <span className="block bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Future
                </span>
                Today
              </h1>

              <p className="text-xl text-gray-300 leading-relaxed max-w-lg">
                Discover premium products that blend innovation with style.
                Experience shopping reimagined with our curated collection of
                the world's finest brands.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/shop"
                className="group relative inline-flex items-center justify-center px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 rounded-full text-white font-semibold text-lg transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/25 hover:scale-105"
              >
                <FiShoppingBag className="mr-2" size={20} />
                Explore Collection
                <FiArrowRight
                  className="ml-2 group-hover:translate-x-1 transition-transform"
                  size={20}
                />
              </Link>
            </div>

            {/* Stats */}
            <div className="flex items-center space-x-8 pt-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-white">50K+</div>
                <div className="text-sm text-gray-400">Happy Customers</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-white">10K+</div>
                <div className="text-sm text-gray-400">Products</div>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center space-x-1 mb-1">
                  {[...Array(5)].map((_, i) => (
                    <FiStar
                      key={i}
                      className="text-yellow-400 fill-current"
                      size={16}
                    />
                  ))}
                </div>
                <div className="text-sm text-gray-400">4.9 Rating</div>
              </div>
            </div>
          </div>

          {/* Right Column - Visual Elements */}
          <div className="relative animate-fade-in-right">
            {/* Main Product Showcase */}
            <div className="relative">
              {/* Floating Product Cards */}
              <div className="relative z-10 space-y-6">
                {/* Main Product Card */}
                {/* Main Product Card */}
                <Link
                  to="/shop"
                  className="block bg-white/10 backdrop-blur-lg border border-white/20 rounded-3xl p-6 shadow-2xl animate-float transition-transform hover:scale-105 cursor-pointer"
                >
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center">
                      <FiShoppingBag className="text-white" size={24} />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold text-lg">Premium Collection</h3>
                      <p className="text-gray-300 text-sm">Curated for excellence</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="text-2xl font-bold text-white">$299</div>
                    <div className="bg-green-500 text-white text-xs px-3 py-1 rounded-full">
                      Best Seller
                    </div>
                  </div>
                </Link>


                {/* Secondary Cards */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-4 animate-float animation-delay-1000">
                    <div className="flex items-center space-x-2 mb-3">
                      <FiTruck className="text-blue-400" size={20} />
                      <span className="text-white font-medium text-sm">
                        Free Shipping
                      </span>
                    </div>
                    <p className="text-gray-400 text-xs">On orders over $50</p>
                  </div>

                  <div className="bg-white/5 backdrop-blur-lg border border-white/10 rounded-2xl p-4 animate-float animation-delay-2000">
                    <div className="flex items-center space-x-2 mb-3">
                      <FiShield className="text-green-400" size={20} />
                      <span className="text-white font-medium text-sm">
                        Secure
                      </span>
                    </div>
                    <p className="text-gray-400 text-xs">Protected payments</p>
                  </div>
                </div>
              </div>

              {/* Background Glow */}
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-pink-600/20 rounded-3xl blur-3xl"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-6 h-10 border-2 border-white/30 rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white/50 rounded-full mt-2 animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
