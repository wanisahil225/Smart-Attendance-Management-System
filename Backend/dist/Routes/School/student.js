"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.studentRouter = void 0;
const express_1 = __importDefault(require("express"));
const AuthenticateSchema_1 = require("../../MiddleWare/AuthenticateSchema");
exports.studentRouter = express_1.default.Router();
const StudentController_1 = require("../../Controller/School/StudentController");
const multer_1 = __importDefault(require("multer"));
const StudentRegister_1 = require("../../Schema/StudentRegister");
const HolidayController_1 = require("../../Controller/School/HolidayController");
const SchoolController_1 = require("../../Controller/School/SchoolController");
const Authenticate_1 = require("../../MiddleWare/Authenticate");
const Attendancecontroller_1 = require("../../Controller/Attendancecontroller");
const authenticateStudents_1 = __importDefault(require("../../MiddleWare/authenticateStudents"));
const upload = (0, multer_1.default)({ dest: 'uploads/' });
// Get monthly attendance data
exports.studentRouter.get('/monthly', authenticateStudents_1.default, StudentController_1.getMonthlyAttendance);
exports.studentRouter.get('/classes', StudentController_1.getClasses);
// Get students by class
exports.studentRouter.get('/students', StudentController_1.getStudentsByClass);
// Get monthly report for a specific student
exports.studentRouter.get('/monthlyReport', StudentController_1.getMonthlyReport);
// Get class-wise attendance summary (optional)
exports.studentRouter.get('/classAttendanceSummary', StudentController_1.getClassAttendanceSummary);
// Get attendance by date range (bonus feature)
exports.studentRouter.get('/attendanceByDateRange', StudentController_1.getAttendanceByDateRange);
// Download attendance as CSV
exports.studentRouter.get('/download', authenticateStudents_1.default, StudentController_1.downloadAttendanceCSV);
exports.studentRouter.post("/registerStudent", (0, AuthenticateSchema_1.validateSchema)(StudentRegister_1.studentValidationSchema), Authenticate_1.authenticateAdmin, StudentController_1.registerStudent);
exports.studentRouter.delete("/student/:id", Authenticate_1.authenticateAdmin, StudentController_1.deleteStudent);
exports.studentRouter.get("/studentsPresent", StudentController_1.studentPresentToday);
exports.studentRouter.get("/allStudents", Authenticate_1.authenticateAdmin, StudentController_1.getAllStudents);
exports.studentRouter.post("/Holiday", HolidayController_1.postHoliday);
exports.studentRouter.delete("/Holiday/:id", HolidayController_1.deleteHoliday);
exports.studentRouter.put("/Holiday/:id", HolidayController_1.putHoliday);
exports.studentRouter.get("/Holiday", HolidayController_1.getAllHolidays);
exports.studentRouter.post('/login', SchoolController_1.loginController);
exports.studentRouter.get("/Student/:id", StudentController_1.getStudentById);
exports.studentRouter.put("/Student/:id", StudentController_1.updateStudentById);
exports.studentRouter.post("/AttendaceLogin", SchoolController_1.loginAttendanceController);
exports.studentRouter.post('/studentlogin', SchoolController_1.studentLogin);
exports.studentRouter.post('/bulk-upload', upload.single('file'), StudentController_1.bulkUpload);
exports.studentRouter.post("/markAttendance/:id", Authenticate_1.authenticateAttendance, Attendancecontroller_1.markAttendance);
exports.studentRouter.get("/attendance/:aadhaarNumber", Authenticate_1.authenticateAttendance, StudentController_1.getStudent);
//# sourceMappingURL=student.js.map