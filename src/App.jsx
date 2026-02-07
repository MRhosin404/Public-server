// src/App.jsx
import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Import your pages
import Home from "./pages/Home.jsx";
import Uploads from "./pages/Uploads.jsx";
import Login from "./pages/login/login.jsx";
import Dashboard from "./pages/Dashboard/Dashboard.jsx";
import AdminCRUD from "./pages/AdminCRUD.jsx";
import Play from "./pages/Play.jsx";// ✅ New Player Page

function App() {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("user")) || null
  );

  // Sync user state with LocalStorage for persistence
  useEffect(() => {
    if (user) {
      localStorage.setItem("user", JSON.stringify(user));
    } else {
      localStorage.removeItem("user");
    }
  }, [user]);

  // Login Guard: Redirect everyone to login if not authenticated
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      {/* 1. Main Landing Page */}
      <Route path="/" element={<Home user={user} setUser={setUser} />} />

      {/* 2. Single Video Player Page (id based) */}
      <Route path="/play/:id" element={<Play user={user} setUser={setUser} />} />

      {/* 3. Regular User Upload Page */}
      <Route path="/uploads" element={<Uploads user={user} setUser={setUser} />} />

      {/* 4. Admin Studio Upload Dashboard */}
      <Route
        path="/dashboard"
        element={
          user?.role === "admin" ? (
            <Dashboard user={user} setUser={setUser} />
          ) : (
            <Navigate to="/" />
          )
        }
      />

      {/* 5. Admin CRUD Content Management */}
      <Route
        path="/admin-crud"
        element={
          user?.role === "admin" ? (
            <AdminCRUD user={user} setUser={setUser} />
          ) : (
            <Navigate to="/" />
          )
        }
      />

      {/* Auth & Redirection Fallbacks */}
      <Route path="/login" element={<Navigate to="/" />} />
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

export default App;
