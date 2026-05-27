const mongoose = require("mongoose");
const dns = require("dns");
require("dotenv").config();

// Set system DNS servers to Google and Cloudflare to resolve SRV record issue in Node.js
try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (err) {
  console.warn("Could not set custom DNS servers:", err.message);
}

const MONGO_URL = process.env.MONGO_URL;

const connectDB = async () => {
    try{
        await mongoose.connect(MONGO_URL);
        console.log("MongoDB connected");
    }catch (error) {
    console.error("DB Error:", error.message);
    throw error;
  }
}

module.exports = connectDB;