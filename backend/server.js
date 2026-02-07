// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");
const fs = require("fs");
const videosRouter = require("./routes/videos");
const authRouter = require("./routes/auth");

const app = express();

// ✅ .env ফাইল থেকে BASE URL use
const API_BASE = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";
const frontendPath = path.resolve(__dirname, "../dist");

// মিডলওয়্যার
app.use(cors());
app.use(express.json());

// Serving both folders as static
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/thumbnails", express.static(path.join(__dirname, "thumbnails")));

app.use("/api/videos", videosRouter);
app.use("/api/auth", authRouter);

//  ফ্রন্টএন্ড স্ট্যাটিক ফাইল সার্ভ করা
app.use(express.static(frontendPath));

// ডাটাবেস কানেকশন (২০২৬ আধুনিক সিনট্যাক্স)
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/reactplayer";

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("Database connected"))
    .catch(err => console.log(err));


app.get("/{*splat}", (req, res) => {
    const indexPath = path.join(frontendPath, "index.html");
    if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
    } else {
        res.status(404).send("Frontend build missing! Please run 'npm run build' in the root folder.");
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Server running on port: ${PORT}`);
    console.log(`📡 Local: http://localhost:${PORT}`);
    console.log(`🌐 Network: ${process.env.FRONTEND_URL}`); // আপনার .env থেকে আইপি দেখাবে
});
