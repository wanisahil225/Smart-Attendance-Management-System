"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAttendanceByDateRange = exports.getClassAttendanceSummary = exports.getMonthlyReport = exports.getStudentsByClass = exports.getClasses = exports.downloadAttendanceCSV = exports.getMonthlyAttendance = exports.studentPresentToday = exports.updateStudentById = exports.getStudentById = exports.getAllStudents = exports.getStudent = exports.deleteStudent = exports.registerStudent = exports.bulkUpload = void 0;
const studentModel_1 = __importDefault(require("../../Models/studentModel"));
const getSixdigitAdhaar_1 = require("../../Helpers/getSixdigitAdhaar");
const CheckAdhaarExits_1 = __importDefault(require("../../Helpers/CheckAdhaarExits"));
const AttendanceModel_1 = __importDefault(require("../../Models/AttendanceModel"));
const sequelize_1 = require("sequelize");
const studentLoginModel_1 = __importDefault(require("../../Models/studentLoginModel"));
const bcrypt_1 = __importDefault(require("bcrypt"));
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const csv_parser_1 = __importDefault(require("csv-parser"));
const stream = __importStar(require("stream"));
const HolidaysModel_1 = __importDefault(require("../../Models/HolidaysModel"));
const LeaveApplication_1 = __importDefault(require("../../Models/LeaveApplication"));
const moment_timezone_1 = __importDefault(require("moment-timezone"));
class StudentDTO {
    aadhaarNumber;
    studentName;
    parentage;
    class;
    phone;
    email;
    address;
    isoTemplate;
    profileImage;
}
const bulkUpload = async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    const students = [];
    const errors = [];
    try {
        const bufferStream = new stream.PassThrough();
        bufferStream.end(req.file.buffer);
        bufferStream
            .pipe((0, csv_parser_1.default)())
            .on('data', async (row) => {
            const studentDto = (0, class_transformer_1.plainToClass)(StudentDTO, {
                aadhaarNumber: row.aadhaarNumber,
                studentName: row.studentName,
                parentage: row.parentage,
                class: row.class,
                phone: row.phone,
                email: row.email,
                address: row.address,
                isoTemplate: row.isoTemplate,
                profileImage: row.profileImage,
            });
            const validationErrors = await (0, class_validator_1.validate)(studentDto);
            if (validationErrors.length > 0) {
                errors.push({ row: students.length + 2, errors: validationErrors });
            }
            else {
                students.push(studentDto);
            }
        })
            .on('end', async () => {
            if (errors.length > 0) {
                return res.status(400).json({ errors });
            }
            // Bulk create students
            await studentModel_1.default.bulkCreate(students);
            res.status(200).json({ message: 'Students uploaded successfully' });
        })
            .on('error', (error) => {
            console.error('Error processing file:', error);
            res.status(500).json({ error: 'Internal server error' });
        });
    }
    catch (error) {
        console.error('Error processing file:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
exports.bulkUpload = bulkUpload;
const registerStudent = async (req, res, next) => {
    try {
        let i = 0;
        let adhaarNumber;
        do {
            adhaarNumber = (0, getSixdigitAdhaar_1.getNextAadhaarDigits)(req.body.aadhaarNumber, i);
            const exits = await (0, CheckAdhaarExits_1.default)(adhaarNumber.toString());
            console.log("Response", exits);
            if (!exits) {
                console.log("NOt exits");
                i = 7;
                break;
            }
            console.log(adhaarNumber);
            i += 1;
        } while (i < 5);
        req.body.aadhaarNumber = adhaarNumber?.toString();
        console.log("Adhaar number: ", adhaarNumber);
        // const id = res.locals.user.id;
        console.log(adhaarNumber);
        const response = await studentModel_1.default.create({
            ...req.body,
            adminId: res.locals.user.id
        });
        const hashedPassword = await bcrypt_1.default.hash(adhaarNumber.toString(), 10);
        const data = {
            name: req.body.studentName,
            loginID: adhaarNumber,
            password: hashedPassword,
            adminId: res.locals.user.id
        };
        await studentLoginModel_1.default.create(data);
        return res.status(200).json(response);
    }
    catch (error) {
        console.log(error);
        next(error);
    }
};
exports.registerStudent = registerStudent;
const deleteStudent = async (req, res, next) => {
    try {
        const studentRecord = await studentModel_1.default.findByPk(req.params.id);
        if (studentRecord) {
            const schoolIddDB = studentRecord.getDataValue('userLoginId');
            await studentRecord.destroy();
            return res.status(200).json({ messgae: 'Record Deleted Successfully!!!', record: studentRecord });
        }
        else {
            return res.status(404).json({ message: "Student Record not found!!" });
        }
    }
    catch (error) {
        next(error);
    }
};
exports.deleteStudent = deleteStudent;
const getStudent = async (req, res, next) => {
    try {
        const { aadhaarNumber } = req.params;
        const student = await studentModel_1.default.findOne({
            where: { aadhaarNumber },
            attributes: ["isoTemplate", "id"],
        });
        if (!student)
            return res.status(404).json({ message: 'Invalid attendance Id' });
        return res.status(200).json({ message: 'Record found Successfully!!!', student });
    }
    catch (error) {
        next(error);
    }
};
exports.getStudent = getStudent;
const getAllStudents = async (req, res, next) => {
    try {
        let filter = { where: { adminId: res.locals.user.id } };
        if (res.locals.user.role == 'admin')
            filter = {};
        console.log(res.locals.user);
        const students = await studentModel_1.default.findAndCountAll(filter);
        return res.status(200).json(students);
    }
    catch (error) {
        next(error);
    }
};
exports.getAllStudents = getAllStudents;
const getStudentById = async (req, res, next) => {
    try {
        const response = await studentModel_1.default.findOne({
            where: { id: req.params.id },
            attributes: {
                exclude: ["id", "createdAt", "updatedAt", "userLoginId", "isoTemplate"],
            },
        });
        return res.status(200).json({ message: "Found Successfully!!!", response });
    }
    catch (error) {
        next(error);
    }
};
exports.getStudentById = getStudentById;
const updateStudentById = async (req, res, next) => {
    try {
        const id = req.params.id;
        const studentRecord = await studentModel_1.default.findByPk(id);
        if (studentRecord) {
            const userLoggedId = studentRecord.getDataValue('userLoginId');
            const userLoginId = res.locals.user.id;
            if (userLoggedId != userLoginId) {
                return res.status(401).json({ message: 'Should doesn"t to your school' });
            }
            studentRecord.set(req.body);
            await studentRecord.save();
            return res.json({ message: 'Updated Successfly' });
        }
        else {
            return res.status(404).json({ message: 'Invalid student Id' });
        }
    }
    catch (error) {
        next(error);
    }
};
exports.updateStudentById = updateStudentById;
const studentPresentToday = async (req, res, next) => {
    try {
        const today = new Date(req.query?.date).toISOString().split('T')[0];
        const studentPresent = await AttendanceModel_1.default.findAndCountAll({
            where: {
                InTime: {
                    [sequelize_1.Op.gte]: today + "T00:00:00.000Z",
                    [sequelize_1.Op.lt]: today + "T23:59:59.999Z",
                },
            },
            include: [
                {
                    model: studentModel_1.default,
                    required: false,
                    right: true,
                    attributes: ["studentName", "parentage"],
                },
            ],
            order: [["InTime", "desc"]],
            attributes: ["InTime", "outTime"],
        });
        return res.status(200).json({ message: 'Found Successfully', students: studentPresent });
    }
    catch (error) {
        next(error);
    }
};
exports.studentPresentToday = studentPresentToday;
// Get monthly attendance for a student
const getMonthlyAttendance = async (req, res) => {
    try {
        const studentId = req.decoded.dataValues.id;
        const { year, month } = req.query;
        // Validate required parameters
        if (!year || !month) {
            return res.status(400).json({
                success: false,
                message: "Year and month are required parameters"
            });
        }
        const yearNum = parseInt(year);
        const monthNum = parseInt(month);
        // Get the first and last day of the month
        const startDate = new Date(yearNum, monthNum - 1, 1);
        const endDate = new Date(yearNum, monthNum, 0);
        // Get student details
        const student = await studentModel_1.default.findByPk(studentId);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }
        // Get all attendance records for the month
        const attendanceRecords = await AttendanceModel_1.default.findAll({
            where: {
                studentId: studentId,
                InTime: {
                    [sequelize_1.Op.between]: [startDate, endDate]
                }
            },
            order: [['InTime', 'ASC']]
        });
        // Get all holidays for the month
        const holidays = await HolidaysModel_1.default.findAll({
            where: {
                date: {
                    [sequelize_1.Op.between]: [startDate, endDate]
                }
            }
        });
        // Get approved leave applications for the month
        const leaveApplications = await LeaveApplication_1.default.findAll({
            where: {
                studentId: studentId,
                status: 'Approved',
                [sequelize_1.Op.or]: [
                    {
                        startDate: {
                            [sequelize_1.Op.between]: [startDate, endDate]
                        }
                    },
                    {
                        endDate: {
                            [sequelize_1.Op.between]: [startDate, endDate]
                        }
                    },
                    {
                        [sequelize_1.Op.and]: [
                            {
                                startDate: {
                                    [sequelize_1.Op.lte]: startDate
                                }
                            },
                            {
                                endDate: {
                                    [sequelize_1.Op.gte]: endDate
                                }
                            }
                        ]
                    }
                ]
            }
        });
        // Create a map for quick lookup
        const attendanceMap = new Map();
        attendanceRecords.forEach((record) => {
            const date = new Date(record.InTime).toDateString();
            attendanceMap.set(date, record);
        });
        const holidayMap = new Map();
        holidays.forEach((holiday) => {
            const date = new Date(holiday.date).toDateString();
            holidayMap.set(date, holiday);
        });
        // Create leave date ranges
        const leaveDates = new Set();
        leaveApplications.forEach((leave) => {
            const start = new Date(leave.startDate);
            const end = new Date(leave.endDate);
            for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
                leaveDates.add(date.toDateString());
            }
        });
        // Generate daily attendance data
        const dailyAttendance = [];
        const currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            const dateString = currentDate.toDateString();
            const dayOfWeek = currentDate.getDay();
            const momentDate = (0, moment_timezone_1.default)(currentDate).tz('Asia/Kolkata');
            let status = 'absent';
            let inTime = null;
            let outTime = null;
            let holidayName = null;
            let leaveReason = null;
            // Check if it's a holiday
            if (holidayMap.has(dateString)) {
                status = 'holiday';
                holidayName = holidayMap.get(dateString).name;
            }
            // Check if it's a leave day
            else if (leaveDates.has(dateString)) {
                status = 'leave';
                // Find the leave application for this date
                const leaveApp = leaveApplications.find((leave) => {
                    const leaveStart = new Date(leave.startDate);
                    const leaveEnd = new Date(leave.endDate);
                    return currentDate >= leaveStart && currentDate <= leaveEnd;
                });
                leaveReason = leaveApp ? leaveApp.reason : null;
            }
            // Check if student was present
            else if (attendanceMap.has(dateString)) {
                status = 'present';
                const record = attendanceMap.get(dateString);
                inTime = record.InTime;
                outTime = record.outTime;
            }
            // Skip weekends (optional - you can modify this based on your school's schedule)
            else if (momentDate.day() === 0) {
                status = 'weekend';
            }
            dailyAttendance.push({
                date: new Date(currentDate),
                day: currentDate.getDate(),
                dayOfWeek: currentDate.toLocaleDateString('en-US', { weekday: 'long' }),
                status,
                inTime,
                outTime,
                holidayName,
                leaveReason
            });
            currentDate.setDate(currentDate.getDate() + 1);
        }
        // Calculate statistics
        const totalDays = dailyAttendance.length;
        const presentDays = dailyAttendance.filter(day => day.status === 'present').length;
        const absentDays = dailyAttendance.filter(day => day.status === 'absent').length;
        const holidayDays = dailyAttendance.filter(day => day.status === 'holiday').length;
        const leaveDays = dailyAttendance.filter(day => day.status === 'leave').length;
        const weekendDays = dailyAttendance.filter(day => day.status === 'weekend').length;
        const workingDays = totalDays - holidayDays - weekendDays;
        const attendancePercentage = workingDays > 0 ? ((presentDays / workingDays) * 100).toFixed(2) : 0;
        res.status(200).json({
            success: true,
            data: {
                student: {
                    id: student.id,
                    name: student.studentName,
                    class: student.class,
                    aadhaarNumber: student.aadhaarNumber
                },
                month: monthNum,
                year: yearNum,
                monthName: new Date(yearNum, monthNum - 1).toLocaleDateString('en-US', { month: 'long' }),
                dailyAttendance,
                statistics: {
                    totalDays,
                    workingDays,
                    presentDays,
                    absentDays,
                    holidayDays,
                    leaveDays,
                    weekendDays,
                    attendancePercentage: parseFloat(attendancePercentage)
                }
            }
        });
    }
    catch (error) {
        console.error('Error fetching monthly attendance:', error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
exports.getMonthlyAttendance = getMonthlyAttendance;
// Download attendance as CSV
const downloadAttendanceCSV = async (req, res) => {
    try {
        const studentId = req.decoded.dataValues.id;
        const { year, month } = req.query;
        // Validate required parameters
        if (!year || !month) {
            return res.status(400).json({
                success: false,
                message: "Year and month are required parameters"
            });
        }
        const yearNum = parseInt(year);
        const monthNum = parseInt(month);
        // Get the first and last day of the month
        const startDate = new Date(yearNum, monthNum - 1, 1);
        const endDate = new Date(yearNum, monthNum, 0);
        // Get student details
        const student = await studentModel_1.default.findByPk(studentId);
        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }
        // Get all attendance records for the month
        const attendanceRecords = await AttendanceModel_1.default.findAll({
            where: {
                studentId: studentId,
                InTime: {
                    [sequelize_1.Op.between]: [startDate, endDate]
                }
            },
            order: [['InTime', 'ASC']]
        });
        // Get all holidays for the month
        const holidays = await HolidaysModel_1.default.findAll({
            where: {
                date: {
                    [sequelize_1.Op.between]: [startDate, endDate]
                }
            }
        });
        // Get approved leave applications for the month
        const leaveApplications = await LeaveApplication_1.default.findAll({
            where: {
                studentId: studentId,
                status: 'Approved',
                [sequelize_1.Op.or]: [
                    {
                        startDate: {
                            [sequelize_1.Op.between]: [startDate, endDate]
                        }
                    },
                    {
                        endDate: {
                            [sequelize_1.Op.between]: [startDate, endDate]
                        }
                    },
                    {
                        [sequelize_1.Op.and]: [
                            {
                                startDate: {
                                    [sequelize_1.Op.lte]: startDate
                                }
                            },
                            {
                                endDate: {
                                    [sequelize_1.Op.gte]: endDate
                                }
                            }
                        ]
                    }
                ]
            }
        });
        // Create maps for quick lookup
        const attendanceMap = new Map();
        attendanceRecords.forEach((record) => {
            const date = new Date(record.InTime).toDateString();
            attendanceMap.set(date, record);
        });
        const holidayMap = new Map();
        holidays.forEach((holiday) => {
            const date = new Date(holiday.date).toDateString();
            holidayMap.set(date, holiday);
        });
        // Create leave date ranges
        const leaveDates = new Set();
        leaveApplications.forEach((leave) => {
            const start = new Date(leave.startDate);
            const end = new Date(leave.endDate);
            for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
                leaveDates.add(date.toDateString());
            }
        });
        // Generate CSV content
        let csvContent = 'Date,Day,Status,In Time,Out Time,Holiday/Leave Reason\n';
        const currentDate = new Date(startDate);
        while (currentDate <= endDate) {
            const dateString = currentDate.toDateString();
            const dayOfWeek = currentDate.getDay();
            let status = 'Absent';
            let inTime = '';
            let outTime = '';
            let reason = '';
            // Check if it's a holiday
            if (holidayMap.has(dateString)) {
                status = 'Holiday';
                reason = holidayMap.get(dateString).name;
            }
            // Check if it's a leave day
            else if (leaveDates.has(dateString)) {
                status = 'Leave';
                const leaveApp = leaveApplications.find((leave) => {
                    const leaveStart = new Date(leave.startDate);
                    const leaveEnd = new Date(leave.endDate);
                    return currentDate >= leaveStart && currentDate <= leaveEnd;
                });
                reason = leaveApp ? leaveApp.reason : '';
            }
            // Check if student was present
            else if (attendanceMap.has(dateString)) {
                status = 'Present';
                const record = attendanceMap.get(dateString);
                inTime = record.InTime ? new Date(record.InTime).toLocaleTimeString() : '';
                outTime = record.outTime ? new Date(record.outTime).toLocaleTimeString() : '';
            }
            // Skip weekends
            else if (dayOfWeek === 0 || dayOfWeek === 6) {
                status = 'Weekend';
            }
            const formattedDate = currentDate.toLocaleDateString();
            const dayName = currentDate.toLocaleDateString('en-US', { weekday: 'long' });
            csvContent += `${formattedDate},${dayName},${status},${inTime},${outTime},"${reason}"\n`;
            currentDate.setDate(currentDate.getDate() + 1);
        }
        // Set headers for CSV download
        const monthName = new Date(yearNum, monthNum - 1).toLocaleDateString('en-US', { month: 'long' });
        const fileName = `${student.studentName}_Attendance_${monthName}_${yearNum}.csv`;
        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
        res.send(csvContent);
    }
    catch (error) {
        console.error('Error downloading attendance CSV:', error);
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
};
exports.downloadAttendanceCSV = downloadAttendanceCSV;
// Get unique classes
const getClasses = async (req, res, next) => {
    try {
        const classes = await studentModel_1.default.findAll({
            attributes: ['class'],
            group: ['class'],
            order: [['class', 'ASC']],
        });
        const uniqueClasses = classes.map((item) => item.class);
        return res.status(200).json({
            message: 'Classes found successfully',
            classes: uniqueClasses
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getClasses = getClasses;
// Get students by class
const getStudentsByClass = async (req, res, next) => {
    try {
        const { class: className } = req.query;
        if (!className) {
            return res.status(400).json({ message: 'Class parameter is required' });
        }
        const students = await studentModel_1.default.findAll({
            where: { class: className },
            attributes: ['id', 'studentName', 'parentage', 'class'],
            order: [['studentName', 'ASC']],
        });
        return res.status(200).json({
            message: 'Students found successfully',
            students
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getStudentsByClass = getStudentsByClass;
// Get monthly report for a specific student
const getMonthlyReport = async (req, res, next) => {
    try {
        const { studentId, year, month } = req.query;
        if (!studentId || !year || !month) {
            return res.status(400).json({
                message: 'Student ID, year, and month are required'
            });
        }
        // Get student details
        const student = await studentModel_1.default.findByPk(studentId);
        if (!student) {
            return res.status(404).json({ message: 'Student not found' });
        }
        // Calculate date range for the month
        const startDate = (0, moment_timezone_1.default)(`${year}-${month}-01`).startOf('month');
        const endDate = (0, moment_timezone_1.default)(`${year}-${month}-01`).endOf('month');
        // Get all dates in the month
        const datesInMonth = [];
        let currentDate = startDate.clone();
        while (currentDate.isSameOrBefore(endDate)) {
            datesInMonth.push(currentDate.format('YYYY-MM-DD'));
            currentDate.add(1, 'day');
        }
        // Get attendance records for the month
        const attendanceRecords = await AttendanceModel_1.default.findAll({
            where: {
                studentId: studentId,
                InTime: {
                    [sequelize_1.Op.gte]: startDate.toDate(),
                    [sequelize_1.Op.lte]: endDate.toDate(),
                },
            },
            order: [['InTime', 'ASC']],
        });
        // Get holidays for the month
        const holidays = await HolidaysModel_1.default.findAll({
            where: {
                date: {
                    [sequelize_1.Op.gte]: startDate.toDate(),
                    [sequelize_1.Op.lte]: endDate.toDate(),
                },
            },
        });
        // Get approved leave applications for the month
        const leaveApplications = await LeaveApplication_1.default.findAll({
            where: {
                studentId: studentId,
                status: 'Approved',
                [sequelize_1.Op.or]: [
                    {
                        startDate: {
                            [sequelize_1.Op.between]: [startDate.toDate(), endDate.toDate()],
                        },
                    },
                    {
                        endDate: {
                            [sequelize_1.Op.between]: [startDate.toDate(), endDate.toDate()],
                        },
                    },
                    {
                        [sequelize_1.Op.and]: [
                            { startDate: { [sequelize_1.Op.lte]: startDate.toDate() } },
                            { endDate: { [sequelize_1.Op.gte]: endDate.toDate() } },
                        ],
                    },
                ],
            },
        });
        // Create maps for quick lookup
        const attendanceMap = new Map();
        attendanceRecords.forEach((record) => {
            const date = (0, moment_timezone_1.default)(record.InTime).format('YYYY-MM-DD');
            attendanceMap.set(date, record);
        });
        const holidayMap = new Map();
        holidays.forEach((holiday) => {
            const date = (0, moment_timezone_1.default)(holiday.date).format('YYYY-MM-DD');
            holidayMap.set(date, holiday);
        });
        // Create leave date ranges
        const leaveDates = new Set();
        const leaveReasons = new Map();
        leaveApplications.forEach((leave) => {
            const leaveStart = (0, moment_timezone_1.default)(leave.startDate);
            const leaveEnd = (0, moment_timezone_1.default)(leave.endDate);
            let currentLeaveDate = leaveStart.clone();
            while (currentLeaveDate.isSameOrBefore(leaveEnd)) {
                const dateStr = currentLeaveDate.format('YYYY-MM-DD');
                if (currentLeaveDate.isSameOrAfter(startDate) && currentLeaveDate.isSameOrBefore(endDate)) {
                    leaveDates.add(dateStr);
                    leaveReasons.set(dateStr, leave.reason);
                }
                currentLeaveDate.add(1, 'day');
            }
        });
        // Generate report data
        const reportData = datesInMonth.map(date => {
            const attendance = attendanceMap.get(date);
            const holiday = holidayMap.get(date);
            const isOnLeave = leaveDates.has(date);
            let status = 'Absent';
            let inTime = null;
            let outTime = null;
            let holidayName = null;
            let leaveReason = null;
            if (holiday) {
                status = 'Holiday';
                holidayName = holiday.name;
            }
            else if (isOnLeave) {
                status = 'Leave';
                leaveReason = leaveReasons.get(date);
            }
            else if (attendance) {
                status = 'Present';
                inTime = attendance.InTime;
                outTime = attendance.outTime;
            }
            return {
                date,
                status,
                inTime,
                outTime,
                holidayName,
                leaveReason,
            };
        });
        // Calculate summary statistics
        const totalDays = reportData.length;
        const presentDays = reportData.filter(r => r.status === 'Present').length;
        const absentDays = reportData.filter(r => r.status === 'Absent').length;
        const holidayDays = reportData.filter(r => r.status === 'Holiday').length;
        const leaveDays = reportData.filter(r => r.status === 'Leave').length;
        const workingDays = totalDays - holidayDays;
        const attendancePercentage = workingDays > 0 ? ((presentDays / workingDays) * 100).toFixed(2) : 0;
        const summary = {
            totalDays,
            presentDays,
            absentDays,
            holidayDays,
            leaveDays,
            workingDays,
            attendancePercentage,
        };
        return res.status(200).json({
            message: 'Monthly report generated successfully',
            report: reportData,
            summary,
            student: {
                id: student.id,
                name: student.studentName,
                parentage: student.parentage,
                class: student.class,
            },
            period: {
                year: parseInt(year),
                month: parseInt(month),
                monthName: (0, moment_timezone_1.default)(`${year}-${month}-01`).format('MMMM'),
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getMonthlyReport = getMonthlyReport;
// Get attendance summary for multiple students (optional - for class-wise reports)
const getClassAttendanceSummary = async (req, res, next) => {
    try {
        const { class: className, year, month } = req.query;
        if (!className || !year || !month) {
            return res.status(400).json({
                message: 'Class, year, and month are required'
            });
        }
        // Get all students in the class
        const students = await studentModel_1.default.findAll({
            where: { class: className },
            attributes: ['id', 'studentName', 'parentage'],
            order: [['studentName', 'ASC']],
        });
        if (students.length === 0) {
            return res.status(404).json({ message: 'No students found in this class' });
        }
        // Calculate date range for the month
        const startDate = (0, moment_timezone_1.default)(`${year}-${month}-01`).startOf('month');
        const endDate = (0, moment_timezone_1.default)(`${year}-${month}-01`).endOf('month');
        const totalDaysInMonth = endDate.date();
        // Get holidays for the month
        const holidays = await HolidaysModel_1.default.findAll({
            where: {
                date: {
                    [sequelize_1.Op.gte]: startDate.toDate(),
                    [sequelize_1.Op.lte]: endDate.toDate(),
                },
            },
        });
        const holidayDays = holidays.length;
        const workingDays = totalDaysInMonth - holidayDays;
        // Get attendance data for all students
        const studentIds = students.map((s) => s.id);
        const attendanceRecords = await AttendanceModel_1.default.findAll({
            where: {
                studentId: {
                    [sequelize_1.Op.in]: studentIds,
                },
                InTime: {
                    [sequelize_1.Op.gte]: startDate.toDate(),
                    [sequelize_1.Op.lte]: endDate.toDate(),
                },
            },
            include: [
                {
                    model: studentModel_1.default,
                    attributes: ['studentName', 'parentage'],
                },
            ],
        });
        // Get leave applications for all students
        const leaveApplications = await LeaveApplication_1.default.findAll({
            where: {
                studentId: {
                    [sequelize_1.Op.in]: studentIds,
                },
                status: 'Approved',
                [sequelize_1.Op.or]: [
                    {
                        startDate: {
                            [sequelize_1.Op.between]: [startDate.toDate(), endDate.toDate()],
                        },
                    },
                    {
                        endDate: {
                            [sequelize_1.Op.between]: [startDate.toDate(), endDate.toDate()],
                        },
                    },
                    {
                        [sequelize_1.Op.and]: [
                            { startDate: { [sequelize_1.Op.lte]: startDate.toDate() } },
                            { endDate: { [sequelize_1.Op.gte]: endDate.toDate() } },
                        ],
                    },
                ],
            },
            include: [
                {
                    model: studentModel_1.default,
                    attributes: ['studentName'],
                },
            ],
        });
        // Calculate summary for each student
        const studentSummaries = students.map((student) => {
            // Count present days
            const presentDays = attendanceRecords.filter((record) => record.studentId === student.id).length;
            // Count leave days
            let leaveDays = 0;
            leaveApplications.forEach((leave) => {
                if (leave.studentId === student.id) {
                    const leaveStart = moment_timezone_1.default.max((0, moment_timezone_1.default)(leave.startDate), startDate);
                    const leaveEnd = moment_timezone_1.default.min((0, moment_timezone_1.default)(leave.endDate), endDate);
                    leaveDays += leaveEnd.diff(leaveStart, 'days') + 1;
                }
            });
            const absentDays = workingDays - presentDays - leaveDays;
            const attendancePercentage = workingDays > 0 ? ((presentDays / workingDays) * 100).toFixed(2) : 0;
            return {
                studentId: student.id,
                studentName: student.studentName,
                parentage: student.parentage,
                presentDays,
                absentDays,
                leaveDays,
                attendancePercentage,
            };
        });
        return res.status(200).json({
            message: 'Class attendance summary generated successfully',
            summary: studentSummaries,
            classInfo: {
                className,
                totalStudents: students.length,
                year: parseInt(year),
                month: parseInt(month),
                monthName: (0, moment_timezone_1.default)(`${year}-${month}-01`).format('MMMM'),
                totalDaysInMonth,
                holidayDays,
                workingDays,
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getClassAttendanceSummary = getClassAttendanceSummary;
// Export attendance data for a specific date range (bonus feature)
const getAttendanceByDateRange = async (req, res, next) => {
    try {
        const { startDate, endDate, class: className } = req.query;
        if (!startDate || !endDate) {
            return res.status(400).json({
                message: 'Start date and end date are required'
            });
        }
        const start = (0, moment_timezone_1.default)(startDate).startOf('day');
        const end = (0, moment_timezone_1.default)(endDate).endOf('day');
        if (!start.isValid() || !end.isValid()) {
            return res.status(400).json({ message: 'Invalid date format' });
        }
        if (start.isAfter(end)) {
            return res.status(400).json({ message: 'Start date must be before end date' });
        }
        // Build where clause for students
        const studentWhere = {};
        if (className) {
            studentWhere.class = className;
        }
        // Get attendance records
        const attendanceRecords = await AttendanceModel_1.default.findAll({
            where: {
                InTime: {
                    [sequelize_1.Op.gte]: start.toDate(),
                    [sequelize_1.Op.lte]: end.toDate(),
                },
            },
            include: [
                {
                    model: studentModel_1.default,
                    where: studentWhere,
                    attributes: ['studentName', 'parentage', 'class'],
                },
            ],
            order: [['InTime', 'DESC']],
        });
        // Format the response
        const formattedRecords = attendanceRecords.map((record) => ({
            studentId: record.studentId,
            studentName: record.student?.studentName || 'N/A',
            parentage: record.student?.parentage || 'N/A',
            class: record.student?.class || 'N/A',
            inTime: record.InTime,
            outTime: record.outTime,
            date: (0, moment_timezone_1.default)(record.InTime).format('YYYY-MM-DD'),
        }));
        return res.status(200).json({
            message: 'Attendance records found successfully',
            records: formattedRecords,
            totalRecords: formattedRecords.length,
            dateRange: {
                startDate: start.format('YYYY-MM-DD'),
                endDate: end.format('YYYY-MM-DD'),
            },
        });
    }
    catch (error) {
        next(error);
    }
};
exports.getAttendanceByDateRange = getAttendanceByDateRange;
//# sourceMappingURL=StudentController.js.map