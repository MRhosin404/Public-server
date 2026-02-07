// backend/models/Video.js
const mongoose = require("mongoose");

const videoSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, default: "" },
    category: { type: String, default: "Other" },
    user: { type: String, default: "Anonymous" },
    filename: { type: String, required: true },
    thumbnail: { type: String, default: "/placeholder.png" },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Video", videoSchema);
