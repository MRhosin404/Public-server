/**
 * File: Play.jsx
 * Purpose: Professional Video Player Page
 * Features: Stable VideoJS instance, Dynamic Google-style Avatars, 2025 Dark UI
 */

import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Navigation from "./Navigation";
import Sidebar from "./Sidebar";
import VideoJS from "../player/Video.jsx";
import './css/play.css';

const Play = ({ user, setUser }) => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [allVideos, setAllVideos] = useState([]);
    const [currentVideo, setCurrentVideo] = useState(null);
    // ✅ Use API_BASE from .env
    const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

    // 1. Fetch Data
    useEffect(() => {
        fetch(`${API_BASE}/api/videos`)
            .then(res => res.json())
            .then(data => {
                setAllVideos(data);
                const found = data.find(v => v.id.toString() === id?.toString());
                if (found) setCurrentVideo(found);
            })
            .catch(err => console.error("Error loading videos:", err));
    }, [id]);

    // 2. Helper: Generate Google/YouTube style avatar colors
    const getAvatarStyle = (name) => {
        if (!name) return { backgroundColor: '#555' };
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        const hue = Math.abs(hash % 360);
        return {
            backgroundColor: `hsl(${hue}, 65%, 40%)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '1.4rem',
            borderRadius: '50%',
            width: '48px',
            height: '48px',
            flexShrink: 0
        };
    };

    // 3. STABILITY FIX: useMemo prevents the player from restarting on hover
    const videoJsOptions = useMemo(() => {
        if (!currentVideo) return null;
        return {
            autoplay: true,
            controls: true,
            responsive: true,
            fluid: true,
            sources: [{
                src: `${API_BASE}/uploads/${currentVideo.filename}`,
                type: "video/mp4"
            }]
        };
    }, [currentVideo?.filename]);

    return (
        <div className="play-page-bg">
            <Navigation user={user} setUser={setUser} />

            <div className="main-layout">
                {/* Left Sidebar */}
                <Sidebar>
                    <div className="sidebar-header">
                        <h4><i className="bi bi-collection-play"></i> Library</h4>
                    </div>
                    <div className="file-list">
                        {allVideos.map(v => (
                            <div
                                key={v.id}
                                className={`sidebar-item ${v.id.toString() === id?.toString() ? 'active' : ''}`}
                                onClick={() => navigate(`/play/${v.id}`)}
                            >
                                <img src={`${API_BASE}/thumbnails/${v.thumbnail}`} alt="thumb" />
                                <div className="info">
                                    <p className="title text-truncate">{v.title}</p>
                                    <small>{v.uploader}</small>
                                </div>
                            </div>
                        ))}
                    </div>
                </Sidebar>

                {/* Main Content */}
                <div className="content-area">
                    <div className="player-container">
                        {/* Player wrapper with key={id} ensures fresh load only on video change */}
                        {currentVideo && videoJsOptions ? (
                            <div key={id} className="video-wrapper">
                                <VideoJS options={videoJsOptions} />
                            </div>
                        ) : (
                            <div className="player-placeholder text-white">Loading Player...</div>
                        )}

                        {/* Updated Video Meta Section */}
                        <div className="video-meta mt-4">
                            <h2 className="video-main-title text-white fw-bold">{currentVideo?.title}</h2>

                            <div className="uploader-info d-flex align-items-center mt-3">
                                {/* Google/YouTube Style Dynamic Avatar */}
                                <div style={getAvatarStyle(currentVideo?.uploader)}>
                                    {currentVideo?.uploader?.charAt(0).toUpperCase() || "V"}
                                </div>

                                <div className="ms-3">
                                    <h6 className="mb-0 fw-bold text-white">{currentVideo?.uploader}</h6>
                                    {/* Visibility Fix: Brighter white color for 2025 dark theme */}
                                    <small style={{ color: 'rgba(255,255,255,0.7)' }}>
                                        Published: {currentVideo ? new Date(currentVideo.uploadDate).toLocaleDateString() : "2025"}
                                    </small>
                                </div>

                                <button className="btn btn-danger ms-auto rounded-pill px-4 btn-sm fw-bold">
                                    Subscribe
                                </button>
                            </div>

                            <hr className="my-4" style={{ borderColor: 'rgba(255,255,255,0.1)' }} />

                            <div className="video-description">
                                <p style={{ color: 'rgba(255,255,255,0.8)', whiteSpace: 'pre-wrap' }}>
                                    {currentVideo?.description || "No description provided."}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Suggestions Section */}
                    <div className="suggestions-list">
                        <h5 className="mb-3 fw-bold text-white">Up Next</h5>
                        {allVideos
                            .filter(v => v.id.toString() !== id?.toString())
                            .map(v => (
                                <div key={v.id} className="suggestion-card" onClick={() => navigate(`/play/${v.id}`)}>
                                    <div className="thumb-box">
                                        <img src={`${API_BASE}/thumbnails/${v.thumbnail}`} alt="thumb" />
                                    </div>
                                    <div className="details">
                                        <h6 className="mb-1 text-truncate-2 text-white">{v.title}</h6>
                                        <p className="mb-0 small" style={{ color: 'rgba(255,255,255,0.5)' }}>{v.uploader}</p>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Play;
