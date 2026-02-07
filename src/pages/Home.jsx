import React, { useEffect, useState } from "react";
import "./css/Home.css";
import { Carousel, Container, Row, Col, Card } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import Navigation from "./Navigation";
import SearchBar from "../components/SearchBar.jsx";
import useWindowDimensions from "../hooks/useWindowDimensions";

const Home = ({ user, setUser }) => {
    const [videos, setVideos] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const navigate = useNavigate();
    const { width } = useWindowDimensions();

    // ✅ Use API_BASE from env
    const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

    useEffect(() => {
        fetch(`${API_BASE}/api/videos`)
            .then(res => res.json())
            .then(data => setVideos(data))
            .catch(err => console.error(err));
    }, [API_BASE]);

    const filteredVideos = searchTerm.trim() === ""
        ? videos
        : videos.filter(v => v.title.toLowerCase().includes(searchTerm.toLowerCase()));

    const recentVideos = videos.slice(0, 3);

    const carouselHeight = width <= 768 ? 250 : width <= 992 ? 350 : 500;
    const captionFontSize = width <= 768 ? "1rem" : width <= 992 ? "1.2rem" : "1.5rem";
    const captionSubFontSize = width <= 768 ? "0.75rem" : width <= 992 ? "0.85rem" : "1rem";

    return (
        <>
            <Navigation user={user} setUser={setUser} />

            {/* SEARCH BAR */}
            <Container className="my-4">
                <SearchBar
                    value={searchTerm}
                    onChange={setSearchTerm}
                    placeholder="Search by Title or Nickname..."
                    suggestions={videos.map(v => ({
                        id: v.id,
                        title: v.title,
                        thumbnail: `${API_BASE}/thumbnails/${v.thumbnail}`,
                        url: `/play/${v.id}`
                    }))}
                />
            </Container>

            {/* HERO CAROUSEL */}
            {recentVideos.length > 0 && (
                <Carousel
                    className="mb-5 shadow"
                    indicators={width > 768}
                >
                    {recentVideos.map((v) => (
                        <Carousel.Item
                            key={v.id}
                            onClick={() => navigate(`/play/${v.id}`)}
                            style={{ cursor: "pointer" }}
                        >
                            <img
                                className="d-block w-100"
                                src={`${API_BASE}/thumbnails/${v.thumbnail}`}
                                alt={v.title}
                                style={{
                                    height: `${carouselHeight}px`,
                                    objectFit: "cover",
                                    filter: "brightness(0.6)"
                                }}
                            />
                            <Carousel.Caption style={{
                                bottom: width <= 992 ? "0%" : "20%",
                                paddingBottom: width <= 992 ? "0" : "1rem"
                            }}>
                                <h2 className="fw-bold" style={{ fontSize: captionFontSize }}>{v.title}</h2>
                                <p style={{ fontSize: captionSubFontSize }}>
                                    {v.description || "Watch the latest upload now."}
                                </p>
                            </Carousel.Caption>
                        </Carousel.Item>
                    ))}
                </Carousel>
            )}

            {/* VIDEO GRID */}
            <Container>
                <h3 className="mb-4 fw-bold">Explore All Videos</h3>
                <Row>
                    {filteredVideos.map((v) => (
                        <Col key={v.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
                            <Card
                                className="h-100 border-0 shadow-sm video-card"
                                onClick={() => navigate(`/play/${v.id}`)}
                                style={{ cursor: "pointer", transition: "0.3s" }}
                            >
                                <Card.Img
                                    variant="top"
                                    src={`${API_BASE}/thumbnails/${v.thumbnail}`}
                                    style={{ height: "160px", objectFit: "cover" }}
                                />
                                <Card.Body>
                                    <Card.Title className="fs-6 fw-bold text-truncate">{v.title}</Card.Title>
                                    <div className="d-flex justify-content-between small text-gray">
                                        <span>{v.uploader}</span>
                                        <span>{new Date(v.uploadDate).toLocaleDateString()}</span>
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                    {filteredVideos.length === 0 && (
                        <Col>
                            <p className="text-muted text-center">No videos found.</p>
                        </Col>
                    )}
                </Row>
            </Container>
        </>
    );
};

export default Home;
