"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
// Middleware function to validate JWT token
const validateStudentToken = (req, res, next) => {
    // Get the token from the request header
    const token = req.headers.token;
    // Check if token exists
    if (!token) {
        return res.status(401).json({ message: "Unauthorized: No token provided" });
    }
    console.log(token);
    // Verify the token
    jsonwebtoken_1.default.verify(token, "scretkey", (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: "Unauthorized: Invalid token" });
        }
        else {
            // Token is valid
            // You can optionally attach the decoded token to the request object for later use
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            req.decoded = decoded; // Make sure to define req.decoded in the Request interface
            next(); // Call next middleware
        }
    });
};
exports.default = validateStudentToken;
//# sourceMappingURL=authenticateStudents.js.map