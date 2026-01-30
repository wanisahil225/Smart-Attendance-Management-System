import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Interface for the decoded token
interface DecodedToken {
  // Define your decoded token properties here
}

// Middleware function to validate JWT token
const validateStudentToken = (req: Request, res: Response, next: NextFunction) => {
  // Get the token from the request header
  const token = req.headers.token as any;

  // Check if token exists
  if (!token) {
    return res.status(401).json({ message: "Unauthorized: No token provided" });
  }
  console.log(token)
  // Verify the token
  jwt.verify(token, "scretkey", (err:any, decoded: DecodedToken | undefined) => {
    if (err) {
      return res.status(401).json({ message: "Unauthorized: Invalid token" });
    } else {
      // Token is valid
      // You can optionally attach the decoded token to the request object for later use
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (req as any).decoded = decoded; // Make sure to define req.decoded in the Request interface
      next(); // Call next middleware
    }
  });
};

export default validateStudentToken;
