// routes/auth.js
const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

const usersFile = path.join(__dirname, "../data/users.json");

const ensureUsersFile = () => {
    const dir = path.join(__dirname, "../data");
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
    if (!fs.existsSync(usersFile)) {
        fs.writeFileSync(usersFile, JSON.stringify([], null, 2));
    }
};

// POST /api/auth/check - Handles Login and User Registration
router.post("/check", (req, res) => {
    const { firstName, lastName, isAdmin, password } = req.body;

    // ✅ FIX 1: Only firstName is strictly required now
    if (!firstName || firstName.trim().length === 0) {
        return res.status(400).json({ message: "First Name is required" });
    }

    // Clean up inputs (Handling empty lastName)
    const cleanFirstName = firstName.trim();
    const cleanLastName = lastName ? lastName.trim() : "";

    ensureUsersFile();

    let users = [];
    try {
        users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));
    } catch (err) {
        console.error("Error reading users file:", err);
    }

    // ✅ FIX 2: Check for existing user using the cleaned names
    let user = users.find(u => u.firstName === cleanFirstName && u.lastName === cleanLastName);

    if (!user) {
        user = {
            id: Date.now(),
            firstName: cleanFirstName,
            lastName: cleanLastName,
            role: "user",
            isAdmin: false,
            loginDate: new Date().toISOString()
        };
        users.push(user);
        fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
    }

    // Admin check logic
    if (isAdmin) {
        if (password === process.env.ADMIN_PASSWORD) {
            user.role = "admin";
            user.isAdmin = true;
        } else {
            return res.status(401).json({ message: "Admin password incorrect" });
        }
    }

    res.json(user);
});

// POST /api/auth/logout
router.post("/logout", (req, res) => {
    const { firstName, lastName } = req.body;

    // ✅ FIX 3: Allow logout even if lastName is missing
    if (!firstName) {
        return res.status(400).json({ message: "First Name required for logout" });
    }

    const cleanLastName = lastName ? lastName.trim() : "";

    try {
        if (fs.existsSync(usersFile)) {
            const data = fs.readFileSync(usersFile, "utf-8");
            let users = JSON.parse(data);

            const updatedUsers = users.filter(u =>
                !(u.firstName === firstName.trim() && u.lastName === cleanLastName)
            );

            fs.writeFileSync(usersFile, JSON.stringify(updatedUsers, null, 2));
            return res.json({ message: "Successfully logged out" });
        }
        res.status(404).json({ message: "No active users found" });
    } catch (err) {
        console.error("Logout error:", err);
        res.status(500).json({ message: "Server error during logout" });
    }
});

module.exports = router;
