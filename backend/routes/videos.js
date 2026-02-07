// routes/videos.js
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const ffmpegStatic = require('ffmpeg-static');
const ffmpeg = require('fluent-ffmpeg');

ffmpeg.setFfmpegPath(ffmpegStatic);

const videosJsonFile = path.join(__dirname, "../data/videos.json");

const ensureDirs = () => {
    const folders = ["uploads", "thumbnails", "data"];
    folders.forEach(folder => {
        const dir = path.join(__dirname, `../${folder}`);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    });
};
ensureDirs();

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

/**
 * GET: Fetch only PUBLISHED videos (For Public Frontend)
 */
router.get("/", (req, res) => {
    if (fs.existsSync(videosJsonFile)) {
        const data = fs.readFileSync(videosJsonFile, "utf-8");
        const videoList = JSON.parse(data);
        const publicVideos = videoList.filter(v => v.isPublished !== false);
        return res.json(publicVideos);
    }
    res.json([]);
});

/**
 * GET: Fetch ALL videos (For Admin Panel Management)
 */
router.get("/admin", (req, res) => {
    if (fs.existsSync(videosJsonFile)) {
        const data = fs.readFileSync(videosJsonFile, "utf-8");
        return res.json(JSON.parse(data));
    }
    res.json([]);
});

/**
 * POST: Upload Video & Auto-Generate Thumbnail
 */
router.post("/upload", upload.single("video"), async (req, res) => {
    try {
        const { title, description, userName, category } = req.body;
        const videoFile = req.file;
        if (!videoFile) return res.status(400).json({ message: "No video file" });

        const thumbnailName = `thumb-${Date.now()}.png`;
        const thumbnailPath = path.join(__dirname, "../thumbnails");

        ffmpeg(videoFile.path)
            .screenshots({
                timestamps: ["10"],
                filename: thumbnailName,
                folder: thumbnailPath,
                size: "320x240"
            })
            .on("end", () => {
                const videoData = {
                    id: Date.now().toString(),
                    title: title || videoFile.originalname,
                    originalName: videoFile.originalname,
                    description: description || "",
                    uploader: userName || "Name Capture Failed",
                    category: category || "Other",
                    uploadDate: new Date().toISOString(),
                    filename: videoFile.filename,
                    thumbnail: thumbnailName,
                    size: (videoFile.size / (1024 * 1024)).toFixed(2) + " MB",
                    isPublished: true
                };

                let videoList = [];
                if (fs.existsSync(videosJsonFile)) {
                    videoList = JSON.parse(fs.readFileSync(videosJsonFile, "utf-8"));
                }
                videoList.push(videoData);
                fs.writeFileSync(videosJsonFile, JSON.stringify(videoList, null, 2));
                res.json({ message: "Success", video: videoData });
            })
            .on("error", (err) => {
                console.error(err);
                res.status(500).json({ message: "FFmpeg error" });
            });
    } catch (err) {
        res.status(500).json({ message: "Server error" });
    }
});

/**
 * PATCH: Toggle Publish/Unpublish status
 */
router.patch("/:id/toggle-publish", (req, res) => {
    try {
        const videoId = req.params.id;
        if (!fs.existsSync(videosJsonFile)) return res.status(404).json({ message: "Data not found" });

        let videoList = JSON.parse(fs.readFileSync(videosJsonFile, "utf-8"));
        const index = videoList.findIndex(v => v.id.toString() === videoId.toString());

        if (index !== -1) {
            const currentStatus = videoList[index].isPublished !== false;
            videoList[index].isPublished = !currentStatus;
            fs.writeFileSync(videosJsonFile, JSON.stringify(videoList, null, 2));
            return res.json({
                message: videoList[index].isPublished ? "Published" : "Unpublished",
                isPublished: videoList[index].isPublished
            });
        }
        res.status(404).json({ message: "Video not found" });
    } catch (err) {
        res.status(500).json({ message: "Internal server error" });
    }
});

/**
 * PUT: Update Video Metadata
 */
router.put("/:id", (req, res) => {
    try {
        const videoId = req.params.id;
        const { title, description, category } = req.body;
        if (!fs.existsSync(videosJsonFile)) return res.status(404).json({ message: "Data file not found" });

        const data = fs.readFileSync(videosJsonFile, "utf-8");
        let videoList = JSON.parse(data);
        const index = videoList.findIndex(v => v.id.toString() === videoId.toString());

        if (index !== -1) {
            videoList[index].title = title || videoList[index].title;
            videoList[index].description = description || videoList[index].description;
            videoList[index].category = category || videoList[index].category;
            fs.writeFileSync(videosJsonFile, JSON.stringify(videoList, null, 2));
            return res.json({ message: "Update success", video: videoList[index] });
        }
        res.status(404).json({ message: "Video not found" });
    } catch (err) {
        res.status(500).json({ message: "Internal server error" });
    }
});

/**
 * DELETE: Remove record and files
 */
router.delete("/:id", (req, res) => {
    try {
        if (!fs.existsSync(videosJsonFile)) return res.status(404).json({ message: "Data not found" });
        let videoList = JSON.parse(fs.readFileSync(videosJsonFile, "utf-8"));
        const videoId = req.params.id;
        const video = videoList.find(v => v.id.toString() === videoId.toString());

        if (video) {
            const vPath = path.join(__dirname, "../uploads/", video.filename);
            const tPath = path.join(__dirname, "../thumbnails/", video.thumbnail);
            if (fs.existsSync(vPath)) fs.unlinkSync(vPath);
            if (fs.existsSync(tPath)) fs.unlinkSync(tPath);
            const filtered = videoList.filter(v => v.id.toString() !== videoId.toString());
            fs.writeFileSync(videosJsonFile, JSON.stringify(filtered, null, 2));
            return res.json({ message: "Deleted" });
        }
        res.status(404).json({ message: "Not found" });
    } catch (err) {
        res.status(500).json({ message: "Delete error" });
    }
});

module.exports = router;
