const multer = require("multer");
const path = require("path");
const fs = require("fs");

// ensure folders exist
const videoDir = "uploads/videos";
const thumbDir = "uploads/thumbnails";

if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });
if (!fs.existsSync(thumbDir)) fs.mkdirSync(thumbDir, { recursive: true });

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        if (file.fieldname === "video") {
            cb(null, videoDir);
        } else if (file.fieldname === "thumbnail") {
            cb(null, thumbDir);
        } else {
            cb(new Error("Invalid field"));
        }
    },
    filename: (req, file, cb) => {
        const unique =
            Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, unique + path.extname(file.originalname));
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 1024 * 1024 * 500 }, // 500MB
});

module.exports = upload;
