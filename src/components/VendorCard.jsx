import React from "react";

export default function VendorCard({ vendor, onSelectVendor }) {
  // Pull category and a short preview from the first catalogue entry
  const primaryCategory =
    vendor.category || vendor.catalogue?.[0]?.category || "Local Store";

  const previewItems = vendor.catalogue?.[0]?.items?.slice(0, 4).join(", ");
  const description =
    vendor.description ||
    (previewItems ? `Includes: ${previewItems}` : "Browse available items in store.");

  // Build location from city/pincode/address
  const locationText =
    vendor.location ||
    [vendor.address, vendor.city, vendor.pincode].filter(Boolean).join(", ");

  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5 flex flex-col justify-between hover:border-purple-800 transition">
      <div>
        <div className="flex justify-between items-start mb-2">
          <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
            {primaryCategory}
          </span>
          {vendor.rating && (
            <span className="text-xs font-medium text-gray-400">
              ★ {vendor.rating}
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-white mb-1">{vendor.name}</h3>
        <p className="text-xs text-gray-400 leading-relaxed mb-4 line-clamp-2">
          {description}
        </p>
      </div>

      <div className="pt-3 border-t border-gray-800/60 flex items-center justify-between gap-2 text-xs">
        <span className="text-gray-500 truncate" title={locationText}>
          📍 {locationText || "Bengaluru"}
        </span>
        <button
          onClick={() => onSelectVendor(vendor)}
          className="text-red-400 hover:text-red-300 font-semibold transition shrink-0"
        >
          View Menu &rarr;
        </button>
      </div>
    </div>
  );
}

