/**
 * File: src/files/VideoJS.js
 * Purpose: Custom Video Player with instant consecutive skip
 */
import React, { useRef, useEffect, useState } from "react";
import videojs from "video.js";
import "video.js/dist/video-js.css";
import "videojs-playlist";
import "./video.css";

const VideoJS = ({ options, onReady, playlist = [] }) => {
    const videoRef = useRef(null);
    const playerRef = useRef(null);
    const [playing, setPlaying] = useState(false);

    const leftClickCount = useRef(0);
    const rightClickCount = useRef(0);

    // INITIALIZE VIDEOJS
    useEffect(() => {
        if (!videoRef.current || playerRef.current) return;

        const player = playerRef.current = videojs(videoRef.current, options, () => {
            onReady?.(player);
        });

        player.on("play", () => setPlaying(true));
        player.on("pause", () => setPlaying(false));

        return () => {
            if (playerRef.current) {
                playerRef.current.dispose();
                playerRef.current = null;
            }
        };
    }, []);

    // UPDATE SOURCE STABLY
    useEffect(() => {
        const player = playerRef.current;
        if (player && options.sources && options.sources.length > 0) {
            const newSrc = options.sources[0].src;
            const currentSrc = player.currentSrc();

            if (newSrc !== currentSrc) {
                player.src(options.sources);
                if (playlist.length && player.playlist) {
                    player.playlist(playlist);
                }
            }
        }
    }, [options.sources, playlist]);

    // SINGLE CLICK PLAY/PAUSE
    const handleSingleClick = (e) => {
        e.stopPropagation();
        const player = playerRef.current;
        if (player) player.paused() ? player.play() : player.pause();
    };

    // DOUBLE CLICK SKIP WITHOUT ANY DELAY
    const handleSkip = (direction) => {
        const player = playerRef.current;
        if (!player) return;

        if (direction === "left") {
            leftClickCount.current += 1;
            const skipSec = 10 * leftClickCount.current;
            player.currentTime(Math.max(player.currentTime() - 10, 0));
        } else {
            rightClickCount.current += 1;
            const skipSec = 10 * rightClickCount.current;
            player.currentTime(Math.min(player.currentTime() + 10, player.duration() || 99999));
        }

        // Reset counter immediately for next click (no wait)
        if (direction === "left") leftClickCount.current = 0;
        if (direction === "right") rightClickCount.current = 0;
    };

    return (
        <div
            className="video-parent"
            style={{ position: 'relative', width: '100%', backgroundColor: '#000' }}
        >
            {/* VIDEO.JS CONTAINER */}
            <div data-vjs-player>
                <video
                    ref={videoRef}
                    className="video-js vjs-big-play-centered vjs-theme-city"
                    playsInline
                />
            </div>

            {/* CLICK AREAS */}
            <div
                className="leftside"
                style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: '50%' }}
                onClick={handleSingleClick}
                onDoubleClick={() => handleSkip("left")}
            />
            <div
                className="rightside"
                style={{ position: 'absolute', top: 0, bottom: 0, right: 0, width: '50%' }}
                onClick={handleSingleClick}
                onDoubleClick={() => handleSkip("right")}
            />
        </div>
    );
};

export default VideoJS;
