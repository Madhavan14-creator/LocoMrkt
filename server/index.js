import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";
import dotenv from "dotenv";
import Order from "./models/Order.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const VENDORS_FILE = path.join(__dirname, "vendors.json");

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

app.get("/api/vendors", (req, res) => {
  try {
    if (!fs.existsSync(VENDORS_FILE)) return res.json([]);
    let vendors = JSON.parse(fs.readFileSync(VENDORS_FILE, "utf8"));
    const { category, search } = req.query;
    if (category && category !== "All") {
      vendors = vendors.filter(
        (v) => v.category && v.category.toLowerCase() === category.toLowerCase()
      );
    }
    if (search) {
      const q = search.toLowerCase();
      vendors = vendors.filter(
        (v) =>
          (v.name && v.name.toLowerCase().includes(q)) ||
          (v.location && v.location.toLowerCase().includes(q)) ||
          (v.description && v.description.toLowerCase().includes(q))
      );
    }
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

app.listen(PORT, () => {
  console.log(`LocoMrkt Backend running at http://localhost:${PORT}`);
});