require("dotenv").config();
const mongoose = require("mongoose");
const vendors = require("./vendors.json");
const Vendor = require("./models/Vendor.cjs");


async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB Atlas");

    for (const v of vendors) {
      await Vendor.findOneAndUpdate(
        { vendorId: v.vendorId },
        v,
        { upsert: true, new: true }
      );
    }

    console.log(`Seeded ${vendors.length} vendors successfully!`);
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
}

seed();
