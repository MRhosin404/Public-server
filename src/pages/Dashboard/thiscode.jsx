import React, { useEffect, useState } from "react";
import axios from "axios";
import Navigation from "../Navigation";
import VideoCard from "../../components/VideoCard";
import { useNavigate } from "react-router-dom";

const Dashboard = ({ user, setUser }) => {
    const [videos, setVideos] = useState([]);
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate("/login"); // ❌ যদি user না থাকে তাহলে login page এ redirect
        }
        fetchVideos();
    }, [user]);

    const fetchVideos = async () => {
        try {
            const res = await axios.get("http://localhost:5000/api/videos");
            setVideos(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) return alert("Select a video");
        const formData = new FormData();
        formData.append("video", file);
        formData.append("title", title);
        formData.append("description", description);

        try {
            await axios.post("http://localhost:5000/api/videos/upload", formData, {
                headers: { "Content-Type": "multipart/form-data" }
            });
            fetchVideos();
            setFile(null);
            setTitle("");
            setDescription("");
        } catch (err) {
            console.error(err);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await axios.delete(`http://localhost:5000/api/videos/${id}`);
            fetchVideos();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <>
            <Navigation user={user} setUser={setUser} /> {/* ✅ setUser props পাঠানো হলো */}
            <div className="container mt-4">
                <h2>Dashboard</h2>
                <p>Welcome, {user?.firstName} ({user?.role})</p>

                {/* Upload Form */}
                <form onSubmit={handleUpload} className="mb-4">
                    <input
                        type="text"
                        placeholder="Title"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        className="form-control my-2"
                        required
                    />
                    <input
                        type="text"
                        placeholder="Description"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        className="form-control my-2"
                        required
                    />
                    <input
                        type="file"
                        onChange={e => setFile(e.target.files[0])}
                        className="form-control my-2"
                        required
                    />
                    <button className="btn btn-success">
                        {user?.role === "admin" ? "Upload (Admin)" : "Upload (User)"}
                    </button>
                </form>

                {/* Video List */}
                <div className="d-flex flex-wrap">
                    {videos.map(v => (
                        <VideoCard
                            key={v._id}
                            video={v}
                            onDelete={handleDelete}
                            isAdmin={user?.role === "admin"}
                        />
                    ))}
                </div>
            </div>
        </>
    );
};

export default Dashboard;
