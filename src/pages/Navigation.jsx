// Navigation.jsx
import './css/nav.css';
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
// Ensure bootstrap JS is imported in your main index.js or App.jsx 
// to make the hamburger menu work: import "bootstrap/dist/js/bootstrap.bundle.min.js";

const Navigation = ({ user, setUser }) => {
    const [genres, setGenres] = useState([]);
    const navigate = useNavigate();

    // ✅ Use API_BASE from .env
    const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

    useEffect(() => {
        fetch(`${API_BASE}/api/genres`)
            .then(res => res.json())
            .then(data => setGenres(data || []))
            .catch(() => setGenres([]));
    }, [API_BASE]);

    const handleGenreClick = async (genreId) => {
        try {
            const res = await fetch(`${API_BASE}/api/movies?genre=${encodeURIComponent(genreId)}`);
            const json = await res.json();
            console.log(json);
        } catch (err) {
            console.error(err);
        }
    };

    const logout = async () => {
        if (!user) return;
        try {
            await fetch(`${API_BASE}/api/auth/logout`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    firstName: user.firstName,
                    lastName: user.lastName
                }),
            });
            localStorage.removeItem("user");
            setUser(null);
            navigate("/login");
        } catch (err) {
            console.error("Logout failed", err);
            localStorage.removeItem("user");
            setUser(null);
            navigate("/login");
        }
    };

    return (
        <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top">
            <div className="container-fluid">
                {/* LOGO */}
                <a className="navbar-brand d-flex align-items-center me-3" href="/">
                    <div className="logo">
                        <div className="logo-icon"></div>
                        <div className="logo-text">
                            Movie<span>Player</span>
                        </div>
                    </div>
                </a>

                {/* MOBILE TOGGLE BUTTON */}
                <button
                    className="navbar-toggler border-0"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#mainNavbar"
                    aria-controls="mainNavbar"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon" />
                </button>

                <div className="collapse navbar-collapse" id="mainNavbar">
                    {/* LEFT MENU */}
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        <li className="nav-item"><a className="nav-link" href="/">Home</a></li>
                        <li className="nav-item"><a className="nav-link" href="/movies">Movies</a></li>
                        <li className="nav-item"><a className="nav-link" href="/series">Series</a></li>
                        <li className="nav-item"><a className="nav-link" href="/anime">Anime</a></li>

                        <li className="nav-item dropdown">
                            <button
                                className="nav-link dropdown-toggle btn btn-link text-decoration-none shadow-none"
                                data-bs-toggle="dropdown"
                            >
                                Genres
                            </button>
                            <ul className="dropdown-menu shadow">
                                {genres.length > 0 ? genres.map(g => (
                                    <li key={g.id}>
                                        <button
                                            className="dropdown-item"
                                            onClick={() => handleGenreClick(g.id)}
                                        >
                                            {g.name}
                                        </button>
                                    </li>
                                )) : <li><span className="dropdown-item-text text-muted">No Genres</span></li>}
                            </ul>
                        </li>
                    </ul>

                    {/* RIGHT SIDE ACTIONS */}
                    <div className="d-flex flex-wrap align-items-center gap-2 mt-3 mt-lg-0">
                        <button
                            className="btn btn-outline-light btn-sm px-3"
                            onClick={() => navigate("/uploads")}
                        >
                            Upload
                        </button>

                        {user?.role === "admin" && (
                            <div className="d-flex gap-2">
                                <button
                                    className="btn btn-warning btn-sm"
                                    onClick={() => navigate("/dashboard")}
                                >
                                    Dashboard
                                </button>
                                <button
                                    className="btn btn-success btn-sm"
                                    onClick={() => navigate("/admin-crud")}
                                >
                                    CRUD
                                </button>
                            </div>
                        )}

                        {user && (
                            <div className="dropdown">
                                <button
                                    className="btn btn-secondary dropdown-toggle btn-sm"
                                    data-bs-toggle="dropdown"
                                >
                                    {user.firstName}
                                </button>
                                <ul className="dropdown-menu dropdown-menu-end shadow">
                                    <li>
                                        <button className="dropdown-item text-danger" onClick={logout}>
                                            Logout
                                        </button>
                                    </li>
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navigation;
