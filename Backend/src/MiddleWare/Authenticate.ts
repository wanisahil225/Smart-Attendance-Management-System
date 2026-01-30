import UserModel from "../Models/UserLoginModel";
import { NextFunction, Request, Response } from "express";
import jwt,{JsonWebTokenError, JwtPayload} from 'jsonwebtoken'
export const authenticateAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.headers.token as string;
    if (!token) {
      return res.status(401).json({message:'Token not found'})
    }
    const decoded = jwt.verify(token, "secret") as JwtPayload;
   
      const record = await UserModel.findByPk(decoded.id);
    if (record && (record.getDataValue('role')== 'admin' || record.getDataValue('role')== 'sub-admin'  )) {
      res.locals.user = record;
      next();
    } else {
      return res.status(401).json({ message:'User doesn"s Exit'})
    }

  } catch (error) {
    if (error instanceof JsonWebTokenError) {
      return res.status(401).json({message:'Token error'})
    }
    next(error)
  }
}

export const authenticateAttendance = async (  req: Request,  res: Response,  next: NextFunction) => {
  try {
    const token = req.headers.token as string;
    console.log(token," is token")
    if (!token) {
      return res.status(401).json({ message: "Token not found" });
    }
    console.log(token, " is token");
    const decoded = jwt.verify(token, "secret") as JwtPayload;

    const record = await UserModel.findByPk(decoded.id);
    if (record && decoded.role == "Attendance") {
      res.locals.user = record;
      next();
    } else {
      return res.status(401).json({ message: 'User doesn"s Exit' });
    }
  } catch (error) {
    if (error instanceof JsonWebTokenError) {
      return res.status(401).json({ message: "Token error" });
    }
    next(error);
  }
};