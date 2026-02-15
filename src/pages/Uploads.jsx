// Uploads.jsx
import React, { useRef, useState } from "react";
import Navigation from "./Navigation";

const Uploads = ({ user, setUser }) => {
    const videoInputRef = useRef(null);
    const [progress, setProgress] = useState(0);
    const [videoTitle, setVideoTitle] = useState("");
    const [description, setDescription] = useState("");
    const [isUploading, setIsUploading] = useState(false); // ✅ নতুন স্টেট বাটন লক করার জন্য

    const API_BASE = "";

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const fileNameWithoutExtension = file.name.replace(/\.[^/.]+$/, "");
            const cleanTitle = fileNameWithoutExtension.replace(/[_-]/g, " ");
            setVideoTitle(cleanTitle);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const file = videoInputRef.current.files[0];

        if (!file) return alert("Select a video file");

        setIsUploading(true); // ✅ বাটন সাথে সাথে ডিজেবল করে দেওয়া হলো
        const formData = new FormData();
        const myRealName = user ? `${user.firstName} ${user.lastName}` : "Regular User";

        formData.append("userName", myRealName);
        formData.append("title", videoTitle);
        formData.append("description", description);
        formData.append("category", "General");
        formData.append("video", file);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}/api/videos/upload`);

        xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) {
                const percent = Math.round((e.loaded / e.total) * 100);
                setProgress(percent);
            }
        };

        xhr.onload = () => {
            if (xhr.status >= 200 && xhr.status < 300) {
                alert(`Upload complete!`);
                videoInputRef.current.value = "";
                setVideoTitle("");
                setDescription("");
                setProgress(0);
            } else {
                alert(`Upload failed`);
                setProgress(0);
            }
            setIsUploading(false); // ✅ কাজ শেষ হওয়ার পর বাটন আবার সচল হবে
        };

        xhr.onerror = () => {
            alert("Network Error!");
            setIsUploading(false);
            setProgress(0);
        };

        xhr.send(formData);
    };

    return (
        <>
            <Navigation user={user} setUser={setUser} />

            <div style={{ padding: "2rem", maxWidth: "600px", margin: "0 auto" }}>
                <div style={{ background: "#f8f9fa", padding: "30px", borderRadius: "15px", boxShadow: "0 10px 25px rgba(0,0,0,0.1)" }}>
                    <h2 className="text-muted" style={{ fontWeight: "bold", marginBottom: "5px" }}>Upload Video</h2>
                    <p style={{ color: "#666", marginBottom: "25px" }}>
                        Logged in as: <span style={{ color: "#007bff", fontWeight: "600" }}>{user?.firstName} {user?.lastName}</span>
                    </p>

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: "20px" }}>
                            <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", fontSize: "0.9rem" }}>Select Video</label>
                            <input
                                type="file"
                                ref={videoInputRef}
                                accept="video/*"
                                onChange={handleFileChange}
                                required
                                disabled={isUploading} // ✅ আপলোড চলাকালীন ফাইল পরিবর্তন বন্ধ
                                style={{ width: "100%", padding: "12px", border: "2px dashed #ddd", borderRadius: "8px", background: "white" }}
                            />
                        </div>

                        <div style={{ marginBottom: "20px" }}>
                            <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", fontSize: "0.9rem" }}>Video Title</label>
                            <input
                                type="text"
                                value={videoTitle}
                                onChange={(e) => setVideoTitle(e.target.value)}
                                placeholder="Enter title"
                                required
                                disabled={isUploading} // ✅ টাইটেল পরিবর্তন বন্ধ
                                style={{ width: "100%", padding: "12px", border: "1px solid #ddd", borderRadius: "8px" }}
                            />
                        </div>

                        <div style={{ marginBottom: "25px" }}>
                            <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", fontSize: "0.9rem" }}>Description</label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Tell viewers about your video..."
                                disabled={isUploading} // ✅ ডেসক্রিপশন পরিবর্তন বন্ধ
                                style={{ width: "100%", height: "120px", padding: "12px", border: "1px solid #ddd", borderRadius: "8px", resize: "none" }}
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            disabled={isUploading} // ✅ এখানে বাটন ডিজেবল হচ্ছে
                            style={{
                                width: "100%",
                                padding: "15px",
                                background: isUploading ? "#ccc" : "#007bff",
                                color: "white",
                                border: "none",
                                borderRadius: "8px",
                                cursor: isUploading ? "not-allowed" : "pointer",
                                fontWeight: "bold",
                                fontSize: "1rem"
                            }}
                        >
                            {isUploading ? (progress < 100 ? `Uploading (${progress}%)` : "Processing...") : "Publish Video"}
                        </button>
                    </form>

                    {progress > 0 && (
                        <div style={{ marginTop: "25px", height: "10px", width: "100%", background: "#e9ecef", borderRadius: "10px", overflow: "hidden" }}>
                            <div style={{
                                width: `${progress}%`,
                                height: "100%",
                                background: "linear-gradient(90deg, #007bff, #00d4ff)",
                                transition: "width 0.4s ease"
                            }}></div>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};

export default Uploads;