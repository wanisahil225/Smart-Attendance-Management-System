import express from 'express';
import { validateSchema} from '../../MiddleWare/AuthenticateSchema'
export const studentRouter = express.Router();
import {
  registerStudent,
  deleteStudent,
  getStudent,
  getAllStudents,
  getStudentById,
  updateStudentById,
  studentPresentToday,
  bulkUpload,
  getMonthlyAttendance,
  downloadAttendanceCSV,
  getClasses,
  getStudentsByClass,
  getMonthlyReport,
  getClassAttendanceSummary,
  getAttendanceByDateRange,
} from "../../Controller/School/StudentController";
import multer from 'multer';
import { studentValidationSchema } from '../../Schema/StudentRegister';
import { postHoliday, deleteHoliday, putHoliday, getAllHolidays } from '../../Controller/School/HolidayController';
import { loginController,loginAttendanceController, studentLogin} from '../../Controller/School/SchoolController'
import { authenticateAdmin, authenticateAttendance } from '../../MiddleWare/Authenticate';
import { markAttendance } from '../../Controller/Attendancecontroller';
import validateStudentToken from '../../MiddleWare/authenticateStudents';

const upload = multer({ dest: 'uploads/' });
// Get monthly attendance data
studentRouter.get('/monthly', validateStudentToken, getMonthlyAttendance);
studentRouter.get('/classes', getClasses);

// Get students by class
studentRouter.get('/students', getStudentsByClass);

// Get monthly report for a specific student
studentRouter.get('/monthlyReport', getMonthlyReport);

// Get class-wise attendance summary (optional)
studentRouter.get('/classAttendanceSummary', getClassAttendanceSummary);

// Get attendance by date range (bonus feature)
studentRouter.get('/attendanceByDateRange', getAttendanceByDateRange);
// Download attendance as CSV
studentRouter.get('/download', validateStudentToken, downloadAttendanceCSV);
studentRouter.post("/registerStudent", validateSchema(studentValidationSchema),authenticateAdmin, registerStudent);
studentRouter.delete("/student/:id", authenticateAdmin,deleteStudent);
studentRouter.get("/studentsPresent",studentPresentToday);
studentRouter.get("/allStudents",authenticateAdmin, getAllStudents);
studentRouter.post("/Holiday", postHoliday);
studentRouter.delete("/Holiday/:id", deleteHoliday);
studentRouter.put("/Holiday/:id", putHoliday);
studentRouter.get("/Holiday", getAllHolidays);
studentRouter.post('/login', loginController)
studentRouter.get("/Student/:id", getStudentById);
studentRouter.put("/Student/:id", authenticateAdmin, updateStudentById);
studentRouter.post(
  "/AttendaceLogin",
  loginAttendanceController
);
studentRouter.post('/studentlogin',studentLogin)
studentRouter.post('/bulk-upload',upload.single('file'),bulkUpload)
studentRouter.post("/markAttendance/:id", authenticateAttendance, markAttendance);
  studentRouter.get(
    "/attendance/:aadhaarNumber",
    authenticateAttendance,
    getStudent
  );