import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Login = ({ setUser }) => {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [isAdmin, setIsAdmin] = useState(false);
    const [adminPassword, setAdminPassword] = useState("");
    const navigate = useNavigate();

    // ✅ Backend URL from environment variable
    const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:5000";

    const handleSubmit = async (e) => {
        e.preventDefault();

        // VALIDATION: Must have 4 real characters (not just spaces)
        const realLetters = firstName.replace(/\s/g, "");
        if (realLetters.length < 4) {
            return alert("First Name must have at least 4 letters.");
        }

        try {
            // We send lastName as an empty string if it's not provided
            const payload = {
                firstName: firstName.trim(),
                lastName: lastName ? lastName.trim() : "",
                isAdmin
            };

            if (isAdmin) payload.password = adminPassword;

            const res = await fetch(`${API_BASE}/api/auth/check`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (!res.ok) {
                return alert(data.message || "Login failed");
            }

            setUser(data);
            localStorage.setItem("user", JSON.stringify(data));

            if (data.role === "admin") navigate("/dashboard");
            else navigate("/");

        } catch (err) {
            console.error("Error:", err);
            alert("Server connection failed");
        }
    };

    return (
        <div style={{ padding: "2rem", maxWidth: "400px", margin: "60px auto" }}>
            <div style={{ background: "#fff", padding: "30px", borderRadius: "15px", boxShadow: "0 8px 30px rgba(0,0,0,0.1)" }}>
                <h2 style={{ textAlign: "center", marginBottom: "25px" }}>Login</h2>
                <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>

                    <div>
                        <label style={{ fontSize: "12px", fontWeight: "bold" }}>FIRST NAME</label>
                        <input
                            type="text"
                            placeholder="Required (Min 4 letters)"
                            value={firstName}
                            onChange={(e) => setFirstName(e.target.value)}
                            required /* ONLY First Name is required */
                            style={{ width: "100%", padding: "10px", marginTop: "5px", borderRadius: "5px", border: "1px solid #ddd" }}
                        />
                    </div>

                    <div>
                        <label style={{ fontSize: "12px", fontWeight: "bold" }}>LAST NAME (OPTIONAL)</label>
                        <input
                            type="text"
                            placeholder="Optional"
                            value={lastName}
                            onChange={(e) => setLastName(e.target.value)}
                            /* NO 'required' attribute here */
                            style={{ width: "100%", padding: "10px", marginTop: "5px", borderRadius: "5px", border: "1px solid #ddd" }}
                        />
                    </div>

                    {isAdmin && (
                        <input
                            type="password"
                            placeholder="Admin Password"
                            value={adminPassword}
                            onChange={(e) => setAdminPassword(e.target.value)}
                            required
                            style={{ width: "100%", padding: "10px", borderRadius: "5px", border: "1px solid #ddd" }}
                        />
                    )}

                    <label style={{ cursor: "pointer", fontSize: "14px" }}>
                        <input type="checkbox" checked={isAdmin} onChange={(e) => setIsAdmin(e.target.checked)} /> Admin Login
                    </label>

                    <button type="submit" style={{ padding: "12px", background: "#007bff", color: "white", border: "none", borderRadius: "5px", fontWeight: "bold", cursor: "pointer" }}>
                        Submit
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
