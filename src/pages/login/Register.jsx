import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Register = () => {
    const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "" });
    const navigate = useNavigate();

    const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async e => {
        e.preventDefault();
        try {
            const res = await axios.post("http://localhost:5000/api/auth/register", form);
            alert(res.data.message);
            navigate("/login");
        } catch (err) {
            alert(err.response.data.message || "Error");
        }
    };

    return (
        <div className="container mt-5">
            <h2>Register</h2>
            <form onSubmit={handleSubmit}>
                <input name="firstName" placeholder="First Name" onChange={handleChange} className="form-control my-2" />
                <input name="lastName" placeholder="Last Name" onChange={handleChange} className="form-control my-2" />
                <input name="email" placeholder="Email" onChange={handleChange} className="form-control my-2" />
                <input type="password" name="password" placeholder="Password" onChange={handleChange} className="form-control my-2" />
                <button className="btn btn-success">Register</button>
            </form>
        </div>
    );
};

export default Register;
