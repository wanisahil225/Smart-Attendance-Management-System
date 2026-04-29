import UserModel from "../../Models/UserLoginModel"
import { NextFunction, Request, Response } from "express"
import bcrypt from "bcrypt";
import jwt from 'jsonwebtoken'
import studentLoginModel from "../../Models/studentLoginModel";
import StudentModel from "../../Models/studentModel";
// later
export const getPendingAdmins = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const pendingAdmins = await UserModel.findAll({
      where: { isApproved: false },
      attributes: ['id', 'fullName', 'username', 'createdAt']
    });
    res.json(pendingAdmins);
  } catch (error) {
    next(error);
  }
};

// Approve admin
export const approveAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const admin = await UserModel.findByPk(id) as any;

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    admin.isApproved = true;
    await admin.save();

    res.json({ message: "Admin approved successfully" });
  } catch (error) {
    next(error);
  }
};

// Reject admin
export const rejectAdmin = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const admin = await UserModel.findByPk(id);

    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    await admin.destroy();

    res.json({ message: "Admin rejected successfully" });
  } catch (error) {
    next(error);
  }
};
export const loginController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const record = await UserModel.findOne({ where: { username: req.body.email } });
    if (record) {
      console.log(record.getDataValue("password"));
      const passwordCheck = await bcrypt.compare(req.body.password, record.getDataValue('password'));
      if (passwordCheck) {
        if (!record.getDataValue('isApproved')) {
          return res.status(403).json({ message: "Account pending approval" });
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...restRecord } = record.toJSON();
        const token = jwt.sign(restRecord, "secret", { expiresIn: 60 * 60 });
        return res
          .status(200)
          .json({ message: "Login Success", restRecord, token });
      } else {
        return res.status(401).json({ message: 'Invalid Password' });
      }

    } else {
      return res.status(404).json({ message: 'Invalid Username' })
    }
  } catch (error) {
    console.log(error)
    next(error)
  }
}
export const signupController = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { fullName, email, password, subject } = req.body;

    // Check if email already exists
    const existingUser = await UserModel.findOne({ where: { username: email } });
    if (existingUser) {
      return res.status(400).json({ message: "Email already in use" });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create new user
    const newUser = await UserModel.create({
      username: email,
      password: hashedPassword,
      fullName,
      isApproved: false,
      role: 'sub-admin',
      subject
    });

    // Do not send password in response
    const { password: _, ...userWithoutPassword } = newUser.toJSON();

    res.status(201).json({
      message: "Admin account created successfully. Please wait for approval.",
      user: userWithoutPassword,
    });
  } catch (error) {
    next(error);
  }
};
export const loginAttendanceController = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const record = await UserModel.findOne({
      where: { username: req.body.username },
    });
    if (record) {
      console.log(record.getDataValue("password"));
      const passwordCheck = await bcrypt.compare(
        req.body.password,
        record.getDataValue("password")
      );
      if (passwordCheck) {
        if (!record.getDataValue('isApproved')) {
          return res.status(403).json({ message: "Account pending approval" });
        }
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { password, ...restRecord } = record.toJSON();
        restRecord.role = "Attendance";
        const token = jwt.sign(restRecord, "secret");
        return res
          .status(200)
          .json({ message: "Login Success", restRecord, token });
      } else {
        return res.status(401).json({ message: "Invalid Password" });
      }
    } else {
      return res.status(404).json({ message: "Invalid Username" });
    }
  } catch (error) {
    next(error);
  }
};




export const studentLogin = async (
  req: Request,
  res: Response,
) => {
  try {
    const { name, rollNumber: loginID, password: loginpasword } = req.body;

    // Find the student by loginID and name
    const student = await studentLoginModel.findOne({
      where: { loginID },
    });

    if (!student) {
      return res.status(404).json({ error: "User not found" });
    }
    console.log("Data: ", student.getDataValue("password"));

    // Compare the provided password with the hashed password in the database
    const passwordMatch = await bcrypt.compare(
      loginpasword.toString(),
      student.getDataValue("password")
    );

    if (!passwordMatch) {
      return res.status(401).json({ error: "Invalid password" });
    }
    const studentInfo = await StudentModel.findOne({ where: { aadhaarNumber: loginID } });
    if (!studentInfo) {
      return res.status(404).json({ error: "Student record not found" });
    }
    const studentData = studentInfo.toJSON() as any;
    const token = jwt.sign(
      { name, loginID, id: studentData.id, studentId: studentData.id, aadhaarNumber: studentData.aadhaarNumber, class: studentData.class, studentName: studentData.studentName, parentage: studentData.parentage, adminId: studentData.adminId },
      "scretkey"
    );
    res.status(200).json({ ...student.toJSON(), studentId: studentData.id, token });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
}
