/**
 * File: src/components/Dashboard/Dashboard.jsx
 * Supports: All video formats (MP4, MKV, AVI, etc.)
 */
import React, { useEffect, useRef, useState } from 'react';
import { Badge } from 'react-bootstrap';
import Navigation from '../Navigation';
import "../css/upload.css"

const Dashboard = ({ user, setUser }) => {
    const dropZoneRef = useRef(null);
    const videoInputRef = useRef(null);
    const thumbInputRef = useRef(null);
    const previewRef = useRef(null);
    const progressBarRef = useRef(null);
    const uploadPieChartRef = useRef(null);

    // ✅ Use API_BASE as empty for Cloudflare/Production
    const API_BASE = "";

    const [progress, setProgress] = useState(0);
    const [isUploading, setIsUploading] = useState(false); // ✅ বাটন লক করার জন্য নতুন স্টেট

    function updateProgressUI(percent) {
        const p = Math.round(percent);
        setProgress(p);
        if (progressBarRef.current) progressBarRef.current.style.width = p + '%';
        if (uploadPieChartRef.current) {
            uploadPieChartRef.current.style.setProperty('--p', p);
            const span = uploadPieChartRef.current.querySelector('span');
            if (span) span.textContent = p + '%';
        }
    }

    useEffect(() => {
        const dropZone = dropZoneRef.current;
        const videoInput = videoInputRef.current;
        const thumbInput = thumbInputRef.current;
        const preview = previewRef.current;

        if (!dropZone || !videoInput || !preview) return;

        dropZone.onclick = () => {
            if (!isUploading) videoInput.click(); // আপলোড চলাকালীন ক্লিক বন্ধ
        };

        dropZone.ondragover = e => {
            e.preventDefault();
            if (!isUploading) dropZone.classList.add('dragover');
        };
        dropZone.ondragleave = () => dropZone.classList.remove('dragover');
        dropZone.ondrop = e => {
            e.preventDefault();
            if (isUploading) return; // আপলোড চলাকালীন ড্রপ বন্ধ
            dropZone.classList.remove('dragover');
            videoInput.files = e.dataTransfer.files;
            previewFiles();
        };

        videoInput.onchange = previewFiles;
        if (thumbInput) thumbInput.onchange = previewFiles;

        function previewFiles() {
            preview.innerHTML = '';

            if (videoInput.files && videoInput.files[0]) {
                const file = videoInput.files[0];

                const fileNameWithOutExtension = file.name.replace(/\.[^/.]+$/, "");
                const cleanTitle = fileNameWithOutExtension.replace(/[_-]/g, " ");
                const titleInput = document.getElementById("title");
                if (titleInput) titleInput.value = cleanTitle;

                Array.from(videoInput.files).forEach(file => {
                    const ext = file.name.split('.').pop().toLowerCase();
                    const browserSupported = ['mp4', 'webm', 'ogg'].includes(ext);

                    if (!browserSupported) {
                        const info = document.createElement('div');
                        info.className = "alert alert-warning mt-2 small";
                        info.innerHTML = `<strong>${file.name}</strong><br/>Browser preview not supported for .${ext}, but it will upload and process correctly.`;
                        preview.appendChild(info);
                    } else {
                        const video = document.createElement('video');
                        video.src = URL.createObjectURL(file);
                        video.controls = true;
                        video.style.width = '100%';
                        video.style.marginTop = '10px';
                        video.style.borderRadius = '8px';
                        preview.appendChild(video);
                    }
                });
            }
            updateProgressUI(0);
        }

        return () => {
            dropZone.onclick = null;
            videoInput.onchange = null;
        };
    }, [isUploading]); // isUploading ডিপেন্ডেন্সি যোগ করা হয়েছে

    const handleSubmit = e => {
        e.preventDefault();
        const videoFile = videoInputRef.current.files[0];
        if (!videoFile) return alert("Select video first");

        // ✅ আপলোড শুরু - বাটন ডিজেবল
        setIsUploading(true);

        const formData = new FormData();
        const myRealName = user ? `${user.firstName} ${user.lastName}` : "Unknown User";

        formData.append("userName", myRealName);
        formData.append("title", document.getElementById("title").value);
        formData.append("description", document.querySelector("textarea").value);
        formData.append("category", document.querySelector("select").value);
        formData.append("video", videoFile);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}/api/videos/upload`);

        xhr.upload.onprogress = e => {
            if (e.lengthComputable) {
                const percent = (e.loaded / e.total) * 100;
                updateProgressUI(percent);
            }
        };

        xhr.onload = () => {
            if (xhr.status === 200) {
                alert(`Upload Complete!`);
                window.location.reload();
            } else {
                alert("Upload failed. Make sure the server is running.");
                updateProgressUI(0);
                setIsUploading(false); // ব্যর্থ হলে বাটন আবার সচল করা
            }
        };

        xhr.onerror = () => {
            alert("Network error occurred.");
            setIsUploading(false);
            updateProgressUI(0);
        };

        xhr.send(formData);
    };

    if (!user || user.role !== "admin") {
        return <div style={{ padding: "2rem" }}>Access denied. Admins only.</div>;
    }

    return (
        <div className="dashboard-page bg-light min-vh-100">
            <Navigation user={user} setUser={setUser} />

            <div className="progress-pie-chart" id="uploadPieChart" ref={uploadPieChartRef} style={{ '--p': progress }}>
                <div className="ppc-percents">
                    <div className="pcc-percents-wrapper">
                        <span>{progress}%</span>
                    </div>
                </div>
            </div>

            <div className="wrapper py-5">
                <div className=" form-card card shadow-lg border-0 mx-auto" style={{ maxWidth: '1000px', borderRadius: '15px' }}>
                    <div className="card-body p-4 p-md-5">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <div>
                                <h1 className=" h1tag fw-bold mb-1">Studio Upload</h1>
                                <p className="text-muted mb-0">Logged in as: <strong>{user.firstName} {user.lastName}</strong></p>
                            </div>
                            <Badge bg="primary" className="p-2">Admin Studio 2025</Badge>
                        </div>

                        <form id="videoForm" onSubmit={handleSubmit}>
                            <div className="row g-4">
                                <div className="col-lg-7">
                                    <label className="fw-bold text-uppercase small text-secondary mb-2">Step 1: Video File</label>
                                    <div
                                        className={`drop-zone border-dashed ${isUploading ? 'pe-none opacity-50' : ''}`}
                                        id="dropZone"
                                        ref={dropZoneRef}
                                    >
                                        <div className="py-4">
                                            <i className="bi bi-cloud-arrow-up fs-1 text-primary"></i>
                                            <p className="text-muted mt-2">
                                                {isUploading ? "Upload in progress..." : "Drag & drop ANY video here or click to browse"}
                                            </p>
                                        </div>
                                    </div>
                                    <input type="file" id="videoFile" accept="video/*" hidden ref={videoInputRef} disabled={isUploading} />


                                    <label className="fw-bold text-uppercase small text-secondary mt-4 mb-2">Step 2: Metadata</label>
                                    <input type="text" id="title" placeholder="Video Title" required className="form-control form-control-lg mb-3 shadow-sm" disabled={isUploading} />
                                    <textarea className="form-control mb-3 shadow-sm" placeholder="Tell viewers about your video..." rows="4" disabled={isUploading}></textarea>

                                    <label className="fw-bold text-uppercase small text-secondary mb-2">Step 3: Categorize</label>
                                    <select className="form-select mb-4 shadow-sm" disabled={isUploading}>
                                        <option>Music</option>
                                        <option>Education</option>
                                        <option>Gaming</option>
                                        <option>Technology</option>
                                        <option>Other</option>
                                    </select>

                                    {/* ✅ বাটনটি আপলোড চলাকালীন ডিজেবল থাকবে */}
                                    <button type="submit" className="btn btn-primary btn-lg w-100 shadow" disabled={isUploading}>
                                        {isUploading ? (progress < 100 ? `Uploading ${Math.round(progress)}%` : 'Processing... Please wait') : 'Publish Video'}
                                    </button>
                                </div>

                                <div className="col-lg-5">
                                    <label className="fw-bold text-uppercase small text-secondary mb-2">Preview & Status</label>
                                    <div id="preview" className="border rounded bg-light p-3 text-center" style={{ minHeight: '200px', overflowY: 'auto' }} ref={previewRef}>
                                        <p className="text-muted small mt-5">Video preview will appear here</p>
                                    </div>

                                    <div className="mt-4">
                                        <div className="d-flex justify-content-between small mb-1">
                                            <span>Upload Progress</span>
                                            <span>{Math.round(progress)}%</span>
                                        </div>
                                        <div className="progress" style={{ height: '10px' }}>
                                            <div className="progress-bar progress-bar-striped progress-bar-animated bg-success"
                                                ref={progressBarRef}
                                                style={{ width: `${progress}%` }}
                                                role="progressbar"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;