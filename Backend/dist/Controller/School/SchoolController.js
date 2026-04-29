"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.studentLogin = exports.loginAttendanceController = exports.signupController = exports.loginController = exports.rejectAdmin = exports.approveAdmin = exports.getPendingAdmins = void 0;
const UserLoginModel_1 = __importDefault(require("../../Models/UserLoginModel"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const studentLoginModel_1 = __importDefault(require("../../Models/studentLoginModel"));
const studentModel_1 = __importDefault(require("../../Models/studentModel"));
// later
const getPendingAdmins = async (req, res, next) => {
    try {
        const pendingAdmins = await UserLoginModel_1.default.findAll({
            where: { isApproved: false },
            attributes: ['id', 'fullName', 'username', 'createdAt']
        });
        res.json(pendingAdmins);
    }
    catch (error) {
        next(error);
    }
};
exports.getPendingAdmins = getPendingAdmins;
// Approve admin
const approveAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const admin = await UserLoginModel_1.default.findByPk(id);
        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }
        admin.isApproved = true;
        await admin.save();
        res.json({ message: "Admin approved successfully" });
    }
    catch (error) {
        next(error);
    }
};
exports.approveAdmin = approveAdmin;
// Reject admin
const rejectAdmin = async (req, res, next) => {
    try {
        const { id } = req.params;
        const admin = await UserLoginModel_1.default.findByPk(id);
        if (!admin) {
            return res.status(404).json({ message: "Admin not found" });
        }
        await admin.destroy();
        res.json({ message: "Admin rejected successfully" });
    }
    catch (error) {
        next(error);
    }
};
exports.rejectAdmin = rejectAdmin;
const loginController = async (req, res, next) => {
    try {
        const record = await UserLoginModel_1.default.findOne({ where: { username: req.body.email } });
        if (record) {
            console.log(record.getDataValue("password"));
            const passwordCheck = await bcrypt_1.default.compare(req.body.password, record.getDataValue('password'));
            if (passwordCheck) {
                if (!record.getDataValue('isApproved')) {
                    return res.status(403).json({ message: "Account pending approval" });
                }
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { password, ...restRecord } = record.toJSON();
                const token = jsonwebtoken_1.default.sign(restRecord, "secret", { expiresIn: 60 * 60 });
                return res
                    .status(200)
                    .json({ message: "Login Success", restRecord, token });
            }
            else {
                return res.status(401).json({ message: 'Invalid Password' });
            }
        }
        else {
            return res.status(404).json({ message: 'Invalid Username' });
        }
    }
    catch (error) {
        console.log(error);
        next(error);
    }
};
exports.loginController = loginController;
const signupController = async (req, res, next) => {
    try {
        const { fullName, email, password, subject } = req.body;
        // Check if email already exists
        const existingUser = await UserLoginModel_1.default.findOne({ where: { username: email } });
        if (existingUser) {
            return res.status(400).json({ message: "Email already in use" });
        }
        // Hash password
        const saltRounds = 10;
        const hashedPassword = await bcrypt_1.default.hash(password, saltRounds);
        // Create new user
        const newUser = await UserLoginModel_1.default.create({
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
    }
    catch (error) {
        next(error);
    }
};
exports.signupController = signupController;
const loginAttendanceController = async (req, res, next) => {
    try {
        const record = await UserLoginModel_1.default.findOne({
            where: { username: req.body.username },
        });
        if (record) {
            console.log(record.getDataValue("password"));
            const passwordCheck = await bcrypt_1.default.compare(req.body.password, record.getDataValue("password"));
            if (passwordCheck) {
                if (!record.getDataValue('isApproved')) {
                    return res.status(403).json({ message: "Account pending approval" });
                }
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { password, ...restRecord } = record.toJSON();
                restRecord.role = "Attendance";
                const token = jsonwebtoken_1.default.sign(restRecord, "secret");
                return res
                    .status(200)
                    .json({ message: "Login Success", restRecord, token });
            }
            else {
                return res.status(401).json({ message: "Invalid Password" });
            }
        }
        else {
            return res.status(404).json({ message: "Invalid Username" });
        }
    }
    catch (error) {
        next(error);
    }
};
exports.loginAttendanceController = loginAttendanceController;
const studentLogin = async (req, res) => {
    try {
        const { name, rollNumber: loginID, password: loginpasword } = req.body;
        // Find the student by loginID and name
        const student = await studentLoginModel_1.default.findOne({
            where: { loginID },
        });
        if (!student) {
            return res.status(404).json({ error: "User not found" });
        }
        console.log("Data: ", student.getDataValue("password"));
        // Compare the provided password with the hashed password in the database
        const passwordMatch = await bcrypt_1.default.compare(loginpasword.toString(), student.getDataValue("password"));
        if (!passwordMatch) {
            return res.status(401).json({ error: "Invalid password" });
        }
        const studentInfo = await studentModel_1.default.findOne({ where: { aadhaarNumber: loginID } });
        const token = jsonwebtoken_1.default.sign({ name, loginID, id: student.getDataValue("id"), ...studentInfo }, "scretkey");
        res.status(200).json({ ...student.toJSON(), token });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
};
exports.studentLogin = studentLogin;
//# sourceMappingURL=SchoolController.js.map