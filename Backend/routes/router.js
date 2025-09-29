import express from "express";
import {generateSignupOtpController, generateLoginOtpController, verifySignupOtpController, verifyLoginOtpController} from "../controllers/user.js";
import {createNoteController, getAllNotesController, getOneNoteController, deleteNoteController, updateNoteController} from "../controllers/note.js";
import {authZmiddleware} from "../middlewares/authZmiddleware.js";

const router = express.Router();

// Public routes (no authentication required)
router.post("/generate-signup-otp", generateSignupOtpController)
.post("/verify-signup-otp", verifySignupOtpController)
.post("/generate-login-otp", generateLoginOtpController)
.post("/verify-login-otp", verifyLoginOtpController)

// Protected routes (authentication required)
.post("/createNote", authZmiddleware, createNoteController)
.get("/notes", authZmiddleware, getAllNotesController)
.get("/oneNote", authZmiddleware, getOneNoteController)
.delete("/deleteNote", authZmiddleware, deleteNoteController)
.post("/updateNote", authZmiddleware, updateNoteController)

// Debug route (optional - remove in production)
.get("/debug/database", async (req, res) => {
    try {
        const User = (await import("../models/userSchema.js")).default;
        const Note = (await import("../models/noteSchema.js")).default;
        
        const users = await User.find({});
        const notes = await Note.find({});
        
        res.json({
            success: true,
            database: "MongoDB Atlas - noteApp",
            totalUsers: users.length,
            totalNotes: notes.length,
            users: users,
            notes: notes
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
})

// Logout route
.post("/logout", (req, res) => {
    res.clearCookie("token");
    res.json({
        success: true,
        message: "Logged out successfully",
        redirectTo: "/generate-login-otp"
    });
})

// Catch-all route for undefined endpoints
.all("*", (req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.method} ${req.originalUrl} not found. Please check the API documentation.`,
        redirectTo: "/generate-login-otp",
        action: "ROUTE_NOT_FOUND",
        availableRoutes: {
            authentication: [
                "POST /generate-signup-otp",
                "POST /verify-signup-otp", 
                "POST /generate-login-otp",
                "POST /verify-login-otp",
                "POST /logout"
            ],
            notes: [
                "POST /createNote (auth required)",
                "GET /notes (auth required)",
                "GET /oneNote (auth required)", 
                "DELETE /deleteNote (auth required)",
                "POST /updateNote (auth required)"
            ]
        }
    });
});

export default router;