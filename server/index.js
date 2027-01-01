import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Order from "./models/Order.js";
import Vendor from "./models/Vendor.cjs";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

if (!process.env.MONGO_URI) {
  console.error("Missing MONGO_URI environment variable");
} else {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error("MongoDB connection error:", err));
}

app.get("/", (req, res) => {
  res.json({ status: "LocoMrkt API is running", timestamp: new Date() });
});

app.get("/api/vendors", async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {};

    if (category && category !== "All") {
      filter.category = new RegExp(`^${escapeRegex(category)}$`, "i");
    }

    if (search) {
      const regex = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: regex },
        { location: regex },
        { address: regex },
        { description: regex },
        { "catalogue.items": regex },
      ];
    }

    const vendors = await Vendor.find(filter).sort({ vendorId: 1, _id: 1 });
    res.json(vendors);
  } catch (err) {
    console.error("GET /api/vendors error:", err);
    res.status(500).json({ error: "Failed to load vendors data" });
  }
});

app.post("/api/orders", async (req, res) => {
  try {
    const { customerName, customerPhone, address, paymentMethod, items, totalAmount } = req.body;
    if (!items || items.length === 0) {
      return res.status(400).json({ error: "Order must contain at least one item" });
    }
    const newOrder = await Order.create({
      orderId: `LM-${Date.now()}`,
      customerName: customerName || "Guest Customer",
      customerPhone: customerPhone || "Not Provided",
      address: address || "Local Pickup",
      paymentMethod: paymentMethod || "COD",
      items,
      total: totalAmount,
      totalAmount,
      status: "Preparing Order",
      createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    });
    res.status(201).json({ message: "Order placed successfully", order: newOrder });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    res.status(500).json({ error: "Failed to process order" });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1, _id: -1 });
    res.json(orders);
  } catch (err) {
    console.error("GET /api/orders error:", err);
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

app.patch("/api/orders/:orderId/status", async (req, res) => {
  try {
    const { orderId } = req.params;
    const order = await Order.findOne({ orderId });
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }
    const flow = ["Preparing Order", "Out for Delivery", "Delivered"];
    const currentIdx = flow.indexOf(order.status);
    order.status = flow[Math.min(currentIdx + 1, flow.length - 1)];
    await order.save();
    res.json({ message: "Order status updated", order });
  } catch (err) {
    console.error("PATCH /api/orders/:orderId/status error:", err);
    res.status(500).json({ error: "Failed to update order status" });
  }
});

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

app.listen(PORT, () => {
  console.log(`LocoMrkt Backend running at http://localhost:${PORT}`);
});
