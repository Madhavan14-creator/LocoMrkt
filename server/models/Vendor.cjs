const mongoose = require("mongoose");

const vendorSchema = new mongoose.Schema(
  {
    vendorId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, default: "Bengaluru" },
    pincode: { type: String, default: "" },
    catalogue: [
      {
        category: { type: String, required: true },
        items: [{ type: String }]
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vendor', vendorSchema, 'vendors');

