// Uploads.jsx
import React, { useRef, useState } from "react";
import Navigation from "./Navigation";

const Uploads = ({ user, setUser }) => {
    const videoInputRef = useRef(null);
    const [progress, setProgress] = useState(0);
    const [videoTitle, setVideoTitle] = useState("");

    // ✅ Use API_BASE from .env
    const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

    // Auto-fill Title from filename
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
        const description = document.getElementById("description").value;

        if (!file) return alert("Select a video file");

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
                document.getElementById("description").value = "";
                setProgress(0);
            } else {
                alert(`Upload failed`);
                setProgress(0);
            }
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
                                style={{ width: "100%", padding: "12px", border: "1px solid #ddd", borderRadius: "8px" }}
                            />
                            <small style={{ color: "#888" }}>We auto-filled this from your filename, but you can change it.</small>
                        </div>

                        <div style={{ marginBottom: "25px" }}>
                            <label style={{ display: "block", marginBottom: "8px", fontWeight: "bold", fontSize: "0.9rem" }}>Description</label>
                            <textarea
                                id="description"
                                placeholder="Tell viewers about your video..."
                                style={{ width: "100%", height: "120px", padding: "12px", border: "1px solid #ddd", borderRadius: "8px", resize: "none" }}
                            ></textarea>
                        </div>

                        <button
                            type="submit"
                            disabled={progress > 0 && progress < 100}
                            style={{
                                width: "100%",
                                padding: "15px",
                                background: "#007bff",
                                color: "white",
                                border: "none",
                                borderRadius: "8px",
                                cursor: progress > 0 ? "not-allowed" : "pointer",
                                fontWeight: "bold",
                                fontSize: "1rem"
                            }}
                        >
                            {progress > 0 && progress < 100 ? `Uploading (${progress}%)` : "Publish Video"}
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
