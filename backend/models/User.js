const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: { type: String, unique: true },
    password: String,
    role: { type: String, default: "user" }, // admin/user
    isVerified: { type: Boolean, default: false },
    verificationCode: String
});

module.exports = mongoose.model("User", userSchema);
