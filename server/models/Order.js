import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    customerName: { type: String, default: "Guest Customer" },
    customerPhone: { type: String, default: "Not Provided" },
    address: { type: String, default: "Local Pickup" },
    paymentMethod: { type: String, default: "COD" },
    items: { type: Array, required: true },
    total: Number,
    totalAmount: Number,
    status: { type: String, default: "Preparing Order" },
    createdAt: String,
  },
  { timestamps: true }
);

export default mongoose.model("Order", orderSchema);