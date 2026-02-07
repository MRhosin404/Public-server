/**
 * File: AdminCRUD.jsx
 * Fix: Search by Date enabled & API_BASE from .env
 */
import React, { useEffect, useState } from "react";
import { Table, Button, Modal, Image, Form, InputGroup, Badge, Container, Row, Col } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Navigation from './Navigation.jsx';
import "./css/AdminCRUD.css";

const AdminCRUD = ({ user, setUser }) => {
    const navigate = useNavigate();
    const [videos, setVideos] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showPlayModal, setShowPlayModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [currentVideo, setCurrentVideo] = useState(null);
    const [editData, setEditData] = useState({ title: "", description: "", category: "" });

    // ✅ Use API_BASE from environment variable
    const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

    const fetchVideos = async () => {
        try {
            const res = await fetch(`${API_BASE}/api/videos/admin`);
            const data = await res.json();
            setVideos(Array.isArray(data) ? data : []);
        } catch (err) { console.error(err); }
    };

    useEffect(() => { fetchVideos(); }, [API_BASE]);

    // ✅ ENHANCED SEARCH LOGIC (Includes Date Search)
    const filteredVideos = videos.filter(v => {
        const search = searchTerm.toLowerCase();
        const videoDate = v.uploadDate ? new Date(v.uploadDate).toLocaleDateString().toLowerCase() : "";

        return (
            (v.title && v.title.toLowerCase().includes(search)) ||
            (v.uploader && v.uploader.toLowerCase().includes(search)) ||
            (v.category && v.category.toLowerCase().includes(search)) ||
            (videoDate.includes(search))
        );
    });

    const handleTogglePublish = async (id) => {
        try {
            const res = await fetch(`${API_BASE}/api/videos/${id}/toggle-publish`, { method: "PATCH" });
            if (res.ok) fetchVideos();
        } catch (err) { console.error("Toggle failed:", err); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            const res = await fetch(`${API_BASE}/api/videos/${id}`, { method: "DELETE" });
            if (res.ok) fetchVideos();
        } catch (err) { console.error("Delete failed:", err); }
    };

    const handleEditClick = (video) => {
        setCurrentVideo(video);
        setEditData({ title: video.title, description: video.description || "", category: video.category || "General" });
        setShowEditModal(true);
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`${API_BASE}/api/videos/${currentVideo.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editData),
            });
            if (res.ok) { setShowEditModal(false); fetchVideos(); }
        } catch (err) { console.error("Update failed:", err); }
    };

    return (
        <div className="admin-page bg-light min-vh-100 pb-5">
            <Navigation user={user} setUser={setUser} />

            <Container className="py-4">
                <Row className="align-items-center mb-4 g-3">
                    <Col xs={12} md={6}>
                        <h2 className="fw-bold mb-0 text-dark">Content Management</h2>
                        <p className="text-muted small mb-0">Moderation Suite • 2025</p>
                    </Col>
                    <Col xs={12} md={6} className="d-flex justify-content-md-end gap-2">
                        <Badge bg="success" className="d-flex align-items-center px-3 rounded-pill">
                            {videos.length} Total
                        </Badge>
                        <Button variant="primary" className="rounded-pill px-4 shadow-sm" onClick={() => navigate("/dashboard")}>
                            + Upload Video
                        </Button>
                    </Col>
                </Row>

                {/* SEARCH BAR */}
                <div className="mx-auto mb-4" style={{ maxWidth: "650px" }}>
                    <InputGroup className="shadow-sm rounded-pill overflow-hidden bg-white border">
                        <InputGroup.Text className="bg-white border-0 ps-4">🔍</InputGroup.Text>
                        <Form.Control
                            placeholder="Search by Title, Category, or Date (MM/DD/YYYY)..."
                            className="border-0 shadow-none py-2"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </InputGroup>
                </div>

                {filteredVideos.length > 0 ? (
                    <div className=" shadow-sm border-0 rounded-4 overflow-hidden">
                        <div className="table-responsive">
                            <Table hover className="mb-0 align-middle">
                                <thead className="bg-white border-bottom">
                                    <tr className="text-secondary small text-uppercase">
                                        <th className="ps-4 py-3">Content</th>
                                        <th>Date</th>
                                        <th className="text-center">Visibility</th>
                                        <th className="text-end pe-4">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredVideos.map((v) => (
                                        <tr key={v.id}>
                                            <td className="ps-4">
                                                <div className="d-flex align-items-center gap-3">
                                                    <Image
                                                        src={`${API_BASE}/thumbnails/${v.thumbnail}`}
                                                        rounded
                                                        style={{ width: '70px', height: '40px', objectFit: 'cover' }}
                                                    />
                                                    <div className="text-truncate" style={{ maxWidth: '200px' }}>
                                                        <div className="fw-bold text-dark">{v.title}</div>
                                                        <small className="text-muted">{v.category}</small>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-muted small">
                                                {v.uploadDate ? new Date(v.uploadDate).toLocaleDateString() : 'N/A'}
                                            </td>
                                            <td className="text-center">
                                                <Badge
                                                    bg={v.isPublished !== false ? "success-subtle" : "secondary-subtle"}
                                                    className={`${v.isPublished !== false ? "text-success" : "text-secondary"} border rounded-pill px-3 py-2`}
                                                    style={{ cursor: 'pointer', fontSize: '0.65rem' }}
                                                    onClick={() => handleTogglePublish(v.id)}
                                                >
                                                    {v.isPublished !== false ? "● LIVE" : "○ HIDDEN"}
                                                </Badge>
                                            </td>
                                            <td className="text-end pe-4">
                                                <div className="d-flex justify-content-end gap-1">
                                                    <Button variant="light" size="sm" className="rounded-circle" onClick={() => { setCurrentVideo(v); setShowPlayModal(true); }}>👁️</Button>
                                                    <Button variant="light" size="sm" className="rounded-circle" onClick={() => handleEditClick(v)}>✏️</Button>
                                                    <Button variant="light" size="sm" className="rounded-circle text-danger" onClick={() => handleDelete(v.id)}>🗑️</Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </Table>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-5 bg-white rounded-4 shadow-sm">
                        <p className="text-muted mb-0">No videos found matching your search.</p>
                    </div>
                )}
            </Container>

            {/* MODALS */}
            <Modal show={showEditModal} onHide={() => setShowEditModal(false)} centered>
                <Form onSubmit={handleEditSubmit}>
                    <Modal.Header closeButton className="border-0"><Modal.Title className="fw-bold">Edit Content</Modal.Title></Modal.Header>
                    <Modal.Body>
                        <Form.Group className="mb-3">
                            <Form.Label className="small fw-bold">Title</Form.Label>
                            <Form.Control value={editData.title} onChange={e => setEditData({ ...editData, title: e.target.value })} required />
                        </Form.Group>
                        <Form.Group>
                            <Form.Label className="small fw-bold">Category</Form.Label>
                            <Form.Select value={editData.category} onChange={e => setEditData({ ...editData, category: e.target.value })}>
                                <option>Music</option><option>Education</option><option>Gaming</option><option>Other</option>
                            </Form.Select>
                        </Form.Group>
                    </Modal.Body>
                    <Modal.Footer className="border-0">
                        <Button variant="light" onClick={() => setShowEditModal(false)}>Cancel</Button>
                        <Button variant="primary" type="submit" className="rounded-pill px-4">Save</Button>
                    </Modal.Footer>
                </Form>
            </Modal>

            <Modal show={showPlayModal} onHide={() => setShowPlayModal(false)} size="lg" centered>
                <Modal.Body className="p-0 bg-dark overflow-hidden rounded">
                    {currentVideo && (
                        <video src={`${API_BASE}/uploads/${currentVideo.filename}`} controls autoPlay style={{ width: '100%' }} />
                    )}
                </Modal.Body>
            </Modal>
        </div>
    );
};

export default AdminCRUD;
