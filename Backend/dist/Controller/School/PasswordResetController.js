"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resendPasswordResetOtp = exports.resetPassword = exports.verifyPasswordResetOtp = exports.sendPasswordResetOtp = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const nodemailer_1 = __importDefault(require("nodemailer"));
const UserLoginModel_1 = __importDefault(require("../../Models/UserLoginModel"));
const studentLoginModel_1 = __importDefault(require("../../Models/studentLoginModel"));
const studentModel_1 = __importDefault(require("../../Models/studentModel"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// In-memory OTP storage (use Redis in production)
const otpStorage = new Map();
// Email transporter configuration (configure with your email service)
// Email transporter configuration (configure with your email service)
// Generate OTP
const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};
// Send OTP Email
const sendOtpEmail = async (email, otp) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'Password Reset OTP',
        html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Password Reset Request</h2>
        <p>You have requested to reset your password. Please use the following OTP to proceed:</p>
        <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #007bff; letter-spacing: 5px; margin: 0;">${otp}</h1>
        </div>
        <p style="color: #666;">This OTP will expire in 10 minutes.</p>
        <p style="color: #666;">If you didn't request this, please ignore this email.</p>
      </div>
    `,
    };
    const transporter = nodemailer_1.default.createTransport({
        host: 'smtp.gmail.com',
        port: 465,
        secure: true,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
    await transporter.sendMail(mailOptions);
};
// Validation helper
const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};
const validatePassword = (password) => {
    if (!password) {
        return { isValid: false, message: "Password is required" };
    }
    if (password.length < 6) {
        return { isValid: false, message: "Password must be at least 6 characters long" };
    }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
        return { isValid: false, message: "Password must contain at least one uppercase letter, one lowercase letter, and one number" };
    }
    return { isValid: true };
};
// Step 1: Send OTP for password reset
const sendPasswordResetOtp = async (req, res, next) => {
    try {
        const { email, userType = 'admin' } = req.body;
        // Validation
        if (!email) {
            return res.status(400).json({
                error: "Email is required",
                field: "email"
            });
        }
        if (!validateEmail(email)) {
            return res.status(400).json({
                error: "Please enter a valid email address",
                field: "email"
            });
        }
        // Check if user exists based on userType
        let userExists = false;
        if (userType === 'admin') {
            const adminUser = await UserLoginModel_1.default.findOne({ where: { username: email } });
            userExists = !!adminUser;
        }
        else if (userType === 'student') {
            // For students, you might want to check email in StudentModel
            // Assuming StudentModel has an email field
            const student = await studentModel_1.default.findOne({ where: { email: email } });
            userExists = !!student;
        }
        if (!userExists) {
            return res.status(404).json({
                error: "No account found with this email address",
                field: "email"
            });
        }
        // Generate OTP
        const otp = generateOtp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        // Store OTP
        otpStorage.set(email, { otp, expiresAt, attempts: 0 });
        // Send OTP via email
        try {
            await sendOtpEmail(email, otp);
        }
        catch (emailError) {
            console.error('Email sending failed:', emailError);
            return res.status(500).json({
                error: "Failed to send OTP email. Please try again.",
                field: "email"
            });
        }
        res.status(200).json({
            message: "OTP sent successfully to your email address",
            email: email,
            expiresIn: "10 minutes"
        });
    }
    catch (error) {
        console.error('Send OTP error:', error);
        next(error);
    }
};
exports.sendPasswordResetOtp = sendPasswordResetOtp;
// Step 2: Verify OTP
const verifyPasswordResetOtp = async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        // Validation
        if (!email || !otp) {
            return res.status(400).json({
                error: "Email and OTP are required",
                field: !email ? "email" : "otp"
            });
        }
        if (otp.length !== 6) {
            return res.status(400).json({
                error: "OTP must be 6 digits",
                field: "otp"
            });
        }
        // Check if OTP exists
        const storedOtpData = otpStorage.get(email);
        if (!storedOtpData) {
            return res.status(400).json({
                error: "OTP not found or expired. Please request a new OTP.",
                field: "otp"
            });
        }
        // Check if OTP is expired
        if (new Date() > storedOtpData.expiresAt) {
            otpStorage.delete(email);
            return res.status(400).json({
                error: "OTP has expired. Please request a new OTP.",
                field: "otp"
            });
        }
        // Check attempts
        if (storedOtpData.attempts >= 3) {
            otpStorage.delete(email);
            return res.status(400).json({
                error: "Too many failed attempts. Please request a new OTP.",
                field: "otp"
            });
        }
        // Verify OTP
        if (storedOtpData.otp !== otp) {
            storedOtpData.attempts += 1;
            otpStorage.set(email, storedOtpData);
            return res.status(400).json({
                error: `Invalid OTP. ${3 - storedOtpData.attempts} attempts remaining.`,
                field: "otp"
            });
        }
        // OTP verified successfully
        // Generate a temporary token for password reset
        const resetToken = jsonwebtoken_1.default.sign({ email, purpose: 'password_reset' }, process.env.JWT_SECRET || "secret", { expiresIn: '15m' });
        res.status(200).json({
            message: "OTP verified successfully",
            resetToken: resetToken
        });
    }
    catch (error) {
        console.error('Verify OTP error:', error);
        next(error);
    }
};
exports.verifyPasswordResetOtp = verifyPasswordResetOtp;
// Step 3: Reset Password
const resetPassword = async (req, res, next) => {
    try {
        const { resetToken, newPassword, confirmPassword, userType = 'admin' } = req.body;
        // Validation
        if (!resetToken || !newPassword || !confirmPassword) {
            return res.status(400).json({
                error: "All fields are required",
                field: !resetToken ? "resetToken" : !newPassword ? "newPassword" : "confirmPassword"
            });
        }
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                error: "Passwords do not match",
                field: "confirmPassword"
            });
        }
        const passwordValidation = validatePassword(newPassword);
        if (!passwordValidation.isValid) {
            return res.status(400).json({
                error: passwordValidation.message,
                field: "newPassword"
            });
        }
        // Verify reset token
        let decoded;
        try {
            decoded = jsonwebtoken_1.default.verify(resetToken, process.env.JWT_SECRET || "secret");
        }
        catch (tokenError) {
            return res.status(400).json({
                error: "Invalid or expired reset token",
                field: "resetToken"
            });
        }
        if (decoded.purpose !== 'password_reset') {
            return res.status(400).json({
                error: "Invalid reset token",
                field: "resetToken"
            });
        }
        const email = decoded.email;
        // Hash new password
        const saltRounds = 10;
        const hashedPassword = await bcrypt_1.default.hash(newPassword, saltRounds);
        // Update password based on user type
        let updateResult;
        if (userType === 'admin') {
            updateResult = await UserLoginModel_1.default.update({ password: hashedPassword }, { where: { username: email } });
        }
        else if (userType === 'student') {
            // For students, you might need to find by email and update studentLoginModel
            const student = await studentModel_1.default.findOne({ where: { email: email } });
            if (student) {
                updateResult = await studentLoginModel_1.default.update({ password: hashedPassword }, { where: { loginID: student.getDataValue('aadhaarNumber') } });
            }
        }
        if (!updateResult || updateResult[0] === 0) {
            return res.status(404).json({
                error: "User not found or password not updated",
                field: "resetToken"
            });
        }
        // Clean up OTP storage
        otpStorage.delete(email);
        res.status(200).json({
            message: "Password reset successfully. You can now login with your new password."
        });
    }
    catch (error) {
        console.error('Reset password error:', error);
        next(error);
    }
};
exports.resetPassword = resetPassword;
// Resend OTP
const resendPasswordResetOtp = async (req, res, next) => {
    try {
        const { email, userType = 'admin' } = req.body;
        // Validation
        if (!email) {
            return res.status(400).json({
                error: "Email is required",
                field: "email"
            });
        }
        if (!validateEmail(email)) {
            return res.status(400).json({
                error: "Please enter a valid email address",
                field: "email"
            });
        }
        // Check if user exists
        let userExists = false;
        if (userType === 'admin') {
            const adminUser = await UserLoginModel_1.default.findOne({ where: { username: email } });
            userExists = !!adminUser;
        }
        else if (userType === 'student') {
            const student = await studentModel_1.default.findOne({ where: { email: email } });
            userExists = !!student;
        }
        if (!userExists) {
            return res.status(404).json({
                error: "No account found with this email address",
                field: "email"
            });
        }
        // Generate new OTP
        const otp = generateOtp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        // Store new OTP (reset attempts)
        otpStorage.set(email, { otp, expiresAt, attempts: 0 });
        // Send OTP via email
        try {
            await sendOtpEmail(email, otp);
        }
        catch (emailError) {
            console.error('Email sending failed:', emailError);
            return res.status(500).json({
                error: "Failed to send OTP email. Please try again.",
                field: "email"
            });
        }
        res.status(200).json({
            message: "New OTP sent successfully to your email address",
            email: email,
            expiresIn: "10 minutes"
        });
    }
    catch (error) {
        console.error('Resend OTP error:', error);
        next(error);
    }
};
exports.resendPasswordResetOtp = resendPasswordResetOtp;
//# sourceMappingURL=PasswordResetController.js.map