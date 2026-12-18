    const express = require("express");
    const router = express.Router();
    const bcrypt = require("bcryptjs");
    const User = require("../models/User");
    const jwt = require("jsonwebtoken");
    const authMiddleware = require("../middleware/authMiddleware");

    // User Registration
    router.post("/register", async (req, res) => {
        try {
            const { name, email, password } = req.body;

            if (!name || !email || !password) {
                return res.status(400).json({
                    message: "Please fill all fields"
                });
            }

            const existingUser = await User.findOne({ email });

            if (existingUser) {
                return res.status(400).json({
                    message: "User already exists"
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = new User({
                name,
                email,
                password: hashedPassword
            });

            await newUser.save();

            res.status(201).json({
                message: "User registered successfully!"
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    });

    // User Login
    router.post("/login", async (req, res) => {
        try {
            const { email, password } = req.body;

            if (!email || !password) {
                return res.status(400).json({
                    message: "Please fill all fields"
                });
            }

            const user = await User.findOne({ email });

            if (!user) {
                return res.status(400).json({
                    message: "Invalid email or password"
                });
            }

            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(400).json({
                    message: "Invalid email or password"
                });
            }

            const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
            );

            res.status(200).json({
            message: "Login successful!",
            token: token,
            user: { id: user._id, name: user.name, email: user.email }
            });

            } catch (error) {
                res.status(500).json({
                    message: error.message
                });
            }
    });

    // CHANGE PASSWORD

    router.put("/change-password", authMiddleware, async (req, res) => {
        try {
            const { currentPassword, newPassword } = req.body;

            if (!currentPassword || !newPassword) {
                return res.status(400).json({
                    message: "Please fill all fields"
                });
            }

            if (newPassword.length < 6) {
                return res.status(400).json({
                    message: "New password must be at least 6 characters"
                });
            }

            const user = await User.findById(req.user.id);

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            const isMatch = await bcrypt.compare(
                currentPassword,
                user.password
            );

            if (!isMatch) {
                return res.status(400).json({
                    message: "Current password is incorrect"
                });
            }

            user.password = await bcrypt.hash(newPassword, 10);
            await user.save();

            res.status(200).json({
                message: "Password changed successfully!"
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    });

    module.exports = router;