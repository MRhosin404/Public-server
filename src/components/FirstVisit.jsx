import React, { useState } from "react";
import axios from "axios";

const FirstVisit = ({ setUser }) => {
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!firstName.trim()) return alert("First Name is required");

        try {
            const res = await axios.post("http://localhost:5000/api/auth/check", { firstName, lastName });
            setUser(res.data);
        } catch (err) {
            console.error(err);
            alert("Error saving user");
        }
    };

    return (
        <div className="container mt-5">
            <h2>Welcome! Enter your name:</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="First Name"
                    className="form-control my-2"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Last Name (optional)"
                    className="form-control my-2"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                />
                <button className="btn btn-primary">Continue</button>
            </form>
        </div>
    );
};

export default FirstVisit;
