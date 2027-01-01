import React, { useState, useEffect } from "react";
import { Routes, Route, Link, useParams, useNavigate } from "react-router";
import Navbar from "./components/Navbar";
import SearchBar from "./components/SearchBar";
import VendorCard from "./components/VendorCard";
import CartDrawer from "./components/CartDrawer";
import CheckoutModal from "./components/CheckoutModal";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Fallback seed data (ready to swap with GET /api/vendors)
const INITIAL_VENDORS = [
  {
    id: 1,
    name: "Iyengar Bakery & Sweets",
    category: "Bakery",
    description: "Authentic Bengaluru butter biscuits, spicy bread roast, and fresh puffs.",
    location: "Malleshwaram, 8th Main",
    rating: 4.9,
    deliveryTime: "15 MINS",
    phone: "+91 98450 12345",
    items: [
      { id: 101, itemName: "Special Milk Bread", price: 45 },
      { id: 102, itemName: "Khara Biscuit (250g)", price: 80 },
      { id: 103, itemName: "Capsicum Veg Puff", price: 25 },
      { id: 104, itemName: "Filter Coffee Powder (200g)", price: 140 },
    ],
    reviews: [
      { id: 1, user: "Karthik R.", rating: 5, comment: "Freshly baked khara biscuits right out of the oven!" },
      { id: 2, user: "Sneha M.", rating: 5, comment: "Best evening puffs in Malleshwaram." },
    ],
  },
  {
    id: 2,
    name: "Sri Manjunatha Organics",
    category: "Groceries",
    description: "Fresh Karnataka farm produce, organic pulses, and Desi A2 milk.",
    location: "Jayanagar, 4th Block",
    rating: 4.8,
    deliveryTime: "20 MINS",
    phone: "+91 98801 23456",
    items: [
      { id: 201, itemName: "Fresh Nanjanagud Bananas (1kg)", price: 60 },
      { id: 202, itemName: "Nandi Farm Cow Milk (1L)", price: 54 },
      { id: 203, itemName: "Organic Toor Dal (1kg)", price: 165 },
      { id: 204, itemName: "Byadgi Red Chillies (250g)", price: 95 },
    ],
    reviews: [
      { id: 1, user: "Ananya S.", rating: 5, comment: "Super fresh farm produce delivered in 15 mins." },
    ],
  },
  {
    id: 3,
    name: "Namma Auto & Bike Clinic",
    category: "Services",
    description: "Quick two-wheeler servicing, puncture repair, and oil change.",
    location: "Indiranagar, 100ft Road",
    rating: 4.7,
    deliveryTime: "SAME DAY",
    phone: "+91 99002 34567",
    items: [
      { id: 301, itemName: "Scooter General Service", price: 499 },
      { id: 302, itemName: "Tubeless Puncture Fix", price: 120 },
      { id: 303, itemName: "Castrol Engine Oil (1L)", price: 380 },
    ],
    reviews: [],
  },
  {
    id: 4,
    name: "Commercial Street Silk & Cotton",
    category: "Fashion",
    description: "Handloom cotton kurtis, traditional sarees, and tailor adjustments.",
    location: "Commercial Street, Shivajinagar",
    rating: 4.6,
    deliveryTime: "30 MINS",
    phone: "+91 97403 45678",
    items: [
      { id: 401, itemName: "Block Print Cotton Kurti", price: 650 },
      { id: 402, itemName: "Pure Linen Dupatta", price: 350 },
      { id: 403, itemName: "Handmade Jute Tote", price: 280 },
    ],
    reviews: [],
  },
  {
    id: 5,
    name: "SP Road Electronics & Mobile Repair",
    category: "Electronics",
    description: "Instant phone screen replacement, cables, power banks, and accessories.",
    location: "SP Road / Koramangala 5th Block",
    rating: 4.8,
    deliveryTime: "25 MINS",
    phone: "+91 98444 56789",
    items: [
      { id: 501, itemName: "65W Type-C Fast Charger", price: 450 },
      { id: 502, itemName: "Tempered Glass Screen Protector", price: 150 },
      { id: 503, itemName: "10000mAh Power Bank", price: 899 },
    ],
    reviews: [],
  },
  {
    id: 6,
    name: "Subbamma Stores & Spices",
    category: "Groceries",
    description: "Traditional South Indian podis, pickles, and homemade papads.",
    location: "Gandhi Bazaar, Basavanagudi",
    rating: 4.9,
    deliveryTime: "20 MINS",
    phone: "+91 98860 67890",
    items: [
      { id: 601, itemName: "Gunpowder / Chutney Pudi (200g)", price: 90 },
      { id: 602, itemName: "Avakaya Mango Pickle (300g)", price: 130 },
      { id: 603, itemName: "Rice Sandige / Vadam (250g)", price: 85 },
    ],
    reviews: [],
  },
];

// 1. Dynamic Store Detail Page (/store/:id) with Item Search, Live Reviews & Sticky Cart Bar
function StoreDetailPage({
  vendors,
  isLoading,
  cart,
  onUpdateQuantity,
  onAddReview,
  onOpenCart,
  totalCartCount,
  totalCartAmount,
}) {
  const { id } = useParams();
  const [itemQuery, setItemQuery] = useState("");
  const [reviewerName, setReviewerName] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");

  const store = (vendors || []).find((v) => String(v.id) === String(id));

  if (isLoading) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse">
        <div className="h-4 w-40 bg-gray-800 rounded mb-6"></div>
        <div className="bg-gray-900 rounded-2xl p-6 border border-purple-900/40 space-y-4">
          <div className="h-7 w-64 bg-gray-800 rounded"></div>
          <div className="h-4 w-48 bg-gray-800 rounded"></div>
          <div className="h-4 w-full bg-gray-800 rounded"></div>
        </div>
      </main>
    );
  }

  if (!store) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h2 className="text-2xl font-black text-white mb-2">Store Not Found</h2>
        <p className="text-gray-400 text-sm mb-6">
          This vendor link may have moved or is currently offline.
        </p>
        <Link
          to="/"
          className="inline-block bg-red-600 hover:bg-red-700 text-white font-bold px-5 py-2.5 rounded-xl text-sm transition"
        >
          ← Back to Bengaluru Vendors
        </Link>
      </main>
    );
  }

  const storeItems = Array.isArray(store.items) ? store.items : [];
  const storeReviews = Array.isArray(store.reviews) ? store.reviews : [];

  const getItemQuantity = (itemId) => {
    const found = (cart || []).find((i) => i.id === itemId);
    return found ? found.quantity : 0;
  };

  const filteredItems = storeItems.filter((item) =>
    (item?.itemName || "").toLowerCase().includes((itemQuery || "").toLowerCase())
  );

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewComment.trim()) return;
    onAddReview(store.id, {
      id: Date.now(),
      user: reviewerName.trim(),
      rating: Number(reviewRating),
      comment: reviewComment.trim(),
    });
    setReviewerName("");
    setReviewRating(5);
    setReviewComment("");
  };

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
      <div className="flex items-center justify-between mb-5">
        <Link
          to="/"
          className="inline-flex items-center text-xs font-bold text-red-400 hover:text-red-300 transition"
        >
          ← BACK TO ALL STORES
        </Link>
        <Link
          to="/orders"
          className="text-xs font-bold text-purple-400 hover:text-purple-300 transition"
        >
          MY ORDERS →
        </Link>
      </div>

      {/* Store Banner Card */}
      <div className="bg-gray-900 border border-purple-900/50 rounded-2xl p-6 mb-6 shadow-lg">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-purple-950 text-purple-300 border border-purple-800/50 mb-2">
              {store.category}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              {store.name}
            </h1>
            <p className="text-gray-400 text-sm mt-1">{store.description}</p>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <span className="bg-green-950 text-green-400 border border-green-800/50 text-xs font-black px-3 py-1 rounded-lg">
              ★ {store.rating}
            </span>
            <span className="text-xs font-bold text-red-400">
              {store.deliveryTime}
            </span>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-800 flex flex-wrap gap-4 text-xs text-gray-400 font-medium">
          <span>📍 {store.location}</span>
          <span>📞 {store.phone}</span>
        </div>
      </div>

      {/* In-Store Search & Items Header */}
      <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-white">Available Items & Services</h2>
          <span className="text-xs font-bold text-purple-400">
            SHOWING {filteredItems.length} OF {storeItems.length} ITEMS
          </span>
        </div>

        <input
          type="text"
          value={itemQuery}
          onChange={(e) => setItemQuery(e.target.value)}
          placeholder="Search inside this store..."
          className="bg-gray-900 border border-gray-800 focus:border-purple-600 rounded-xl px-3.5 py-2 text-xs text-white placeholder-gray-500 outline-none w-full sm:w-64"
        />
      </div>

      {/* Store Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
        {filteredItems.length > 0 ? (
          filteredItems.map((item) => {
            const qty = getItemQuantity(item.id);
            return (
              <div
                key={item.id}
                className="bg-gray-900/90 border border-gray-800 hover:border-purple-800/60 rounded-xl p-4 flex items-center justify-between transition"
              >
                <div>
                  <h3 className="font-bold text-white text-sm">{item.itemName}</h3>
                  <p className="text-red-400 font-black text-sm mt-1">₹{item.price}</p>
                </div>

                {qty === 0 ? (
                  <button
                    onClick={() => onUpdateQuantity(item, 1)}
                    className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-lg transition cursor-pointer"
                  >
                    + ADD
                  </button>
                ) : (
                  <div className="flex items-center gap-2 bg-gray-950 border border-purple-800/60 rounded-lg px-2 py-1">
                    <button
                      onClick={() => onUpdateQuantity(item)
