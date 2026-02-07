/**
 * File: backend/server.js
 * Optimized for: Root Frontend structure & Local Network Access (2026)
 */
require("dotenv").config(); // This loads your .env variables
const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");
const fs = require("fs");

// রুটস ইম্পোর্ট (আপনার ফাইল অনুযায়ী)
const videosRouter = require("./routes/videos");
const authRouter = require("./routes/auth");

const app = express();

// পোর্ট এবং পাথ সেটআপ
const PORT = process.env.PORT || 5000;

/**
 * ✅ 2026 Debugging: Check if .env is loaded correctly
 * This helps fix the "Admin password incorrect" issue.
 */
console.log("--- System Config Check ---");
if (process.env.ADMIN_PASSWORD) {
    console.log("✅ .env loaded: ADMIN_PASSWORD is set");
} else {
    console.error("❌ .env ERROR: ADMIN_PASSWORD is missing! Check your .env file location.");
}

/** 
 * ✅ পাথ ফিক্স: আপনার স্ট্রাকচার অনুযায়ী 
 * backend ফোল্ডার থেকে এক ধাপ উপরে (../) dist ফোল্ডারটি অবস্থিত।
 */
const frontendPath = path.resolve(__dirname, "../dist");

// মিডলওয়্যার
app.use(cors());
app.use(express.json());

// স্ট্যাটিক ফোল্ডার (ভিডিও এবং থাম্বনেইল যা ব্যাকএন্ডের ভেতরে আছে)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/thumbnails", express.static(path.join(__dirname, "thumbnails")));

// API রুটস
app.use("/api/videos", videosRouter);
app.use("/api/auth", authRouter);

// ফ্রন্টএন্ড স্ট্যাটিক ফাইল সার্ভ করা
app.use(express.static(frontendPath));

// ডাটাবেস কানেকশন (২০২৬ আধুনিক সিনট্যাক্স)
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/reactplayer";
mongoose.connect(MONGO_URI)
    .then(() => console.log("✅ MongoDB Connected Successfully"))
    .catch(err => console.error("❌ MongoDB Connection Error:", err.message));

/** 
 * ✅ রিঅ্যাক্ট রাউটিং হ্যান্ডলার (SPA catch-all)
 * এক্সপ্রেস v5 এবং আধুনিক path-to-regexp এর জন্য {*splat} ব্যবহার করা হয়েছে।
 */
app.get("/{*splat}", (req, res) => {
    const indexPath = path.join(frontendPath, "index.html");
    if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.status(404).send("Frontend build missing! Please run 'npm run build' in the root folder.");
    }
});

/**
 * ✅ লোকাল নেটওয়ার্কে পাবলিশ করার জন্য '0.0.0.0' ব্যবহার করা হয়েছে।
 * এটি আপনার রাউটারের মোবাইল বা অন্যান্য পিসিকে কানেক্ট হতে সাহায্য করবে।
 */
app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server is running on port: ${PORT}`);
    console.log(`📡 Local Access: http://localhost:${PORT}`);
    console.log(`🌐 WiFi Network Access: http://192.168.1.105:${PORT}`); // আপনার ফ্রন্টএন্ডের আইপি অনুযায়ী
});
