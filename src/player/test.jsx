// src/files/VideoJS.js
import React, { useRef, useEffect, useState } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import "videojs-playlist";
import "./video.css"; // এখানে custom CSS থাকবে

const VideoJS = ({ options, onReady, playlist = [] }) => {
    const videoRef = useRef(null);
    const playerRef = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [hover, setHover] = useState(false);

    useEffect(() => {
        if (!videoRef.current) return;

        const player = playerRef.current = videojs(videoRef.current, options, () => {
            onReady?.(player);
        });

        player.on("play", () => setPlaying(true));
        player.on("pause", () => setPlaying(false));

        if (playlist.length) {
            player.playlist(playlist);
        }

        return () => {
            player.dispose();
            playerRef.current = null;
        };
    }, [options, playlist, onReady]);

    const togglePlay = () => {
        const player = playerRef.current;
        if (!player) return;
        player.paused() ? player.play() : player.pause();
    };

    const skip = (sec) => {
        const player = playerRef.current;
        if (!player) return;
        player.currentTime(Math.max(0, player.currentTime() + sec));
    };

    const playlistPrev = () => {
        const player = playerRef.current;
        if (!player || !player.playlist) return;
        player.playlist.previous();
    };

    const playlistNext = () => {
        const player = playerRef.current;
        if (!player || !player.playlist) return;
        player.playlist.next();
    };

    return (
        <div
            className="video-parent"
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
        >
            <video ref={videoRef} className="video-js vjs-big-play-centered" />

            {/* Center Play/Pause Button */}
            {hover && (
                <button className="center-play-btn" onClick={togglePlay}>
                    {playing ? "❚❚" : "►"}
                </button>
            )}

            {/* Left/Right overlays for skip */}
            <div className="leftside" onDoubleClick={() => skip(-10)} />
            <div className="rightside" onDoubleClick={() => skip(10)} />

            {/* Playlist / skip buttons */}
            {hover && (
                <div className="bottom-controls">
                    <button onClick={playlistPrev}>⏮ Prev</button>
                    <button onClick={() => skip(-10)}>«10s</button>
                    <button onClick={() => skip(10)}>10s»</button>
                    <button onClick={playlistNext}>Next ⏭</button>
                </div>
            )}
        </div>
    );
};

export default VideoJS;
