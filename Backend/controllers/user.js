import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/userSchema.js";
import sendOtpEmail from '../utils/otpMailer.js';

const secretKey = 'yourSecretKey';
const otpStore = {};

// Temporary storage for pending registrations
const pendingRegistrations = {};

// Generate OTP for signup
export const generateSignupOtpController = async (req, res) => {
    try {
        const { email, username, DOB } = req.body;
        console.log('Signup OTP requested for email:', email);

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        const existedUser = await User.findOne({ email: email });

        if (existedUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists with this email",
            });
        }

        // Generate OTP for signup verification
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        
        // Store email and OTP temporarily
        pendingRegistrations[email] = {
            email,
            otp,
            expires: Date.now() + 5 * 60 * 1000 // 5 min expiry
        };

        try {
            await sendOtpEmail(email, otp);
        } catch (err) {
            delete pendingRegistrations[email];
            return res.status(500).json({ 
                success: false, 
                message: "Failed to send OTP", 
                error: err.message 
            });
        }

        return res.status(200).json({
            success: true,
            message: "OTP sent to email for registration",
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: `Signup OTP generation failed: ${error.message}`,
            error: error,
        });
    }
}


// Generate OTP for login
export const generateLoginOtpController = async (req, res) => {
    try {
        const { email } = req.body;
        console.log('Login OTP requested for email:', email);

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required",
            });
        }

        const userAvailable = await User.findOne({ email: email });

        if (!userAvailable) {
            return res.status(400).json({
                success: false,
                message: "No account found with this email",
            });
        }

        // Generate OTP for login
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        otpStore[email] = { 
            otp, 
            expires: Date.now() + 5 * 60 * 1000 // 5 min expiry
        };
        
        try {
            await sendOtpEmail(email, otp);
        } catch (err) {
            delete otpStore[email];
            return res.status(500).json({ 
                success: false, 
                message: "Failed to send OTP", 
                error: err.message 
            });
        }
        
        return res.status(200).json({ 
            success: true, 
            message: "OTP sent to email for login" 
        });
        
    } catch (error) {
        return res.status(500).json({ 
            success: false, 
            message: `Login OTP generation failed: ${error.message}` 
        });
    }
}

// OTP verification for signup
export const verifySignupOtpController = async (req, res) => 
    {
    try {
        const { email, otp, username, DOB } = req.body;
        const record = pendingRegistrations[email];
        
        if (!record) {
            return res.status(400).json({ 
                success: false, 
                message: "No signup OTP requested for this email" 
            });
        }
        
        if (Date.now() > record.expires) {
            delete pendingRegistrations[email];
            return res.status(400).json({ 
                success: false, 
                message: "Signup OTP expired" 
            });
        }
        
        if (record.otp !== otp) {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid signup OTP" 
            });
        }
        
        // OTP is valid, create user account
        const registeredUser = await User.create({
            email: record.email,
            name: username,
            DOB: DOB,
        });
        
        // Clean up pending registration
        delete pendingRegistrations[email];
        
        // Generate JWT token for immediate login after signup
        const payload = { 
            id: registeredUser._id, 
            email: registeredUser.email
        };
        
        const token = await jwt.sign(payload, secretKey, { expiresIn: "24h" });
        
        const options = {
            expires: new Date(Date.now() + 60 * 60 * 24 * 1000), // 24 hours
            httpOnly: true,
            path: "/",
            secure: false,
        };
        
        res.cookie("token", token, options);
        
        return res.status(200).json({
            success: true,
            message: "User registered and logged in successfully",
            token,
            registeredUser: registeredUser,
        });
        
    } catch (error) {
        return res.status(400).json({ 
            success: false, 
            message: `Signup OTP verification error: ${error.message}` 
        });
    }
}


export const verifyLoginOtpController = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const record = otpStore[email];
        
        if (!record) {
            return res.status(400).json({ 
                success: false, 
                message: "No login OTP requested for this email" 
            });
        }
        
        if (Date.now() > record.expires) {
            delete otpStore[email];
            return res.status(400).json({ 
                success: false, 
                message: "Login OTP expired" 
            });
        }
        
        if (record.otp !== otp) {
            return res.status(400).json({ 
                success: false, 
                message: "Invalid login OTP" 
            });
        }
        
        // OTP is valid, log user in
        delete otpStore[email];
        const userAvailable = await User.findOne({ email: email });
        
        const payload = { 
            id: userAvailable._id, 
            email: userAvailable.email 
        };
        
        const token = await jwt.sign(payload, secretKey, { expiresIn: "24h" });
        
        const options = {
            expires: new Date(Date.now() + 60 * 60 * 24 * 1000), // 24 hours
            httpOnly: true,
            path: "/",
            secure: false,
        };
        
        res.cookie("token", token, options);
        
        return res.status(200).json({ 
            success: true, 
            message: "Login successful",
            token, 
            userAvailable 
        });
        
    } catch (error) {
        return res.status(400).json({ 
            success: false, 
            message: `Login OTP verification error: ${error.message}` 
        });
    }
}