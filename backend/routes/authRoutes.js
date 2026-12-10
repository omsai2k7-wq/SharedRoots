
/*
=========================================================
PROJECT: Community Resource Management Portal
FILE: backend/routes/authRoutes.js

PURPOSE:
This file handles:
1. User registration
2. Password hashing
3. User login
4. User logout
5. Checking the currently logged-in user

USER INFORMATION IS STORED IN:
backend/data/users.json

Passwords are hashed using bcryptjs.
Plain-text passwords are never saved.
=========================================================
*/

const express = require("express");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

// Import functions for reading and updating JSON files.
const { readData, updateData } = require("../middleware/jsonStorage");

// Import middleware that protects private routes.
const { requireLogin } = require("../middleware/auth");

// Create an Express router.
const router = express.Router();


// -------------------------------------------------------
// HELPER: Remove password information before sending
// user details to the frontend.
// -------------------------------------------------------

function safeUser(user) {

    return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        createdAt: user.createdAt
    };
}


// -------------------------------------------------------
// HELPER: Create a logged-in session.
// -------------------------------------------------------

function createUserSession(req, userId) {

    return new Promise((resolve, reject) => {

        // Create a fresh session after successful login.
        req.session.regenerate((error) => {

            if (error) {
                return reject(error);
            }

            // Store only the user's ID in the session.
            req.session.userId = userId;

            // Save the session before responding.
            req.session.save((saveError) => {

                if (saveError) {
                    return reject(saveError);
                }

                resolve();
            });
        });
    });
}


// -------------------------------------------------------
// ROUTE 1: USER REGISTRATION
// Method: POST
// URL: /api/auth/register
// -------------------------------------------------------

router.post("/register", async (req, res) => {

    try {

        // Read registration details sent by the frontend.
        const {
            name,
            email,
            phone,
            address,
            password
        } = req.body || {};

        // Remove unnecessary spaces from text fields.
        const cleanName = typeof name === "string" ? name.trim() : "";
        const cleanEmail = typeof email === "string"
            ? email.trim().toLowerCase()
            : "";
        const cleanPhone = typeof phone === "string" ? phone.trim() : "";
        const cleanAddress = typeof address === "string"
            ? address.trim()
            : "";

        // Check that all required fields are provided.
        if (
            !cleanName ||
            !cleanEmail ||
            !cleanPhone ||
            !cleanAddress ||
            typeof password !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all registration fields."
            });
        }

        // Validate the user's name.
        if (cleanName.length < 2 || cleanName.length > 60) {
            return res.status(400).json({
                success: false,
                message: "Name must be between 2 and 60 characters."
            });
        }

        // Validate email format.
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(cleanEmail) || cleanEmail.length > 254) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address."
            });
        }

        // Validate phone number.
        const phonePattern = /^\+?[\d\s()-]{7,20}$/;
        const phoneDigits = cleanPhone.replace(/\D/g, "");

        if (
            !phonePattern.test(cleanPhone) ||
            phoneDigits.length < 7
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number."
            });
        }

        // Validate address length.
        if (cleanAddress.length < 5 || cleanAddress.length > 200) {
            return res.status(400).json({
                success: false,
                message: "Address must be between 5 and 200 characters."
            });
        }

        // Require a strong enough password.
        if (password.length < 8 || password.length > 72) {
            return res.status(400).json({
                success: false,
                message: "Password must contain between 8 and 72 characters."
            });
        }

        // Hash the password before saving it.
        const passwordHash = await bcrypt.hash(password, 12);

        // Create a unique ID for the new user.
        const newUser = {
            id: crypto.randomUUID(),
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            address: cleanAddress,
            passwordHash: passwordHash,
            createdAt: new Date().toISOString()
        };

        // Check for duplicate emails and save the user.
        await updateData("users.json", (users) => {

            const emailExists = users.some(
                user => user.email === cleanEmail
            );

            if (emailExists) {
                const error = new Error("An account with this email already exists.");
                error.statusCode = 409;
                throw error;
            }

            users.push(newUser);

            return users;
        });

        // Automatically log in the newly registered user.
        await createUserSession(req, newUser.id);

        // Never send passwordHash to the frontend.
        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            user: safeUser(newUser)
        });

    } catch (error) {

        console.error("Registration error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "Registration failed. Please try again."
        });
    }
});


// -------------------------------------------------------
// ROUTE 2: USER LOGIN
// Method: POST
// URL: /api/auth/login
// -------------------------------------------------------

router.post("/login", async (req, res) => {

    try {

        // Read login details.
        const { email, password } = req.body || {};

        // Check that both fields are provided.
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter your email and password."
            });
        }

        // Normalize the email address.
        const cleanEmail = email.trim().toLowerCase();

        // Read registered users from the JSON file.
        const users = await readData("users.json");

        // Find the account using its email address.
        const user = users.find(
            item => item.email === cleanEmail
        );

        // Use a general error message for invalid credentials.
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Compare the entered password with the saved hash.
        const passwordMatches = await bcrypt.compare(
            password,
            user.passwordHash
        );

        if (!passwordMatches) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Create a new authenticated session.
        await createUserSession(req, user.id);

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            user: safeUser(user)
        });

    } catch (error) {

        console.error("Login error:", error);

        return res.status(500).json({
            success: false,
            message: "Login failed. Please try again."
        });
    }
});


// -------------------------------------------------------
// ROUTE 3: USER LOGOUT
// Method: POST
// URL: /api/auth/logout
// -------------------------------------------------------

router.post("/logout", (req, res) => {

    // Destroy the current login session.
    req.session.destroy((error) => {

        if (error) {
            console.error("Logout error:", error);

            return res.status(500).json({
                success: false,
                message: "Could not log out. Please try again."
            });
        }

        // Remove the session cookie from the browser.
        res.clearCookie("connect.sid");

        return res.status(200).json({
            success: true,
            message: "You have logged out successfully."
        });
    });
});


// -------------------------------------------------------
// ROUTE 4: GET CURRENT LOGGED-IN USER
// Method: GET
// URL: /api/auth/me
// -------------------------------------------------------

router.get("/me", requireLogin, async (req, res) => {

    try {

        // Find the user whose ID is stored in the session.
        const users = await readData("users.json");

        const user = users.find(
            item => item.id === req.session.userId
        );

        // Handle a session referring to a missing account.
        if (!user) {

            return req.session.destroy(() => {
                res.status(401).json({
                    success: false,
                    message: "Your session is no longer valid. Please log in again."
                });
            });
        }

        // Return safe user information without the password hash.
        return res.status(200).json({
            success: true,
            user: safeUser(user)
        });

    } catch (error) {

        console.error("Session check error:", error);

        return res.status(500).json({
            success: false,
            message: "Could not check your login session."
        });
    }
});


// Export the router so server.js can use it.
module.exports = router;
