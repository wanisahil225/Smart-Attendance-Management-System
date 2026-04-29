"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
require("./db/associations");
const config_1 = __importDefault(require("config"));
const body_parser_1 = __importDefault(require("body-parser"));
const connection_1 = __importDefault(require("./db/connection"));
const port = config_1.default.get("port");
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
app.use(body_parser_1.default.json());
app.use((0, cors_1.default)());
const student_1 = require("./Routes/School/student");
const HolidaysModel_1 = __importDefault(require("./Models/HolidaysModel"));
const UserLoginModel_1 = __importDefault(require("./Models/UserLoginModel"));
const studentModel_1 = __importDefault(require("./Models/studentModel"));
const AttendanceModel_1 = __importDefault(require("./Models/AttendanceModel")); // Corrected import path
const ReportRoute_1 = __importDefault(require("./Routes/School/ReportRoute"));
const LeaveApplicationRoute_1 = __importDefault(require("./Routes/School/LeaveApplicationRoute"));
const sequelize_1 = __importDefault(require("sequelize"));
const School_1 = __importDefault(require("./Routes/School/School"));
const announcements_1 = __importDefault(require("./Routes/School/announcements"));
const authenticateStudents_1 = __importDefault(require("./MiddleWare/authenticateStudents"));
app.use("/school", student_1.studentRouter);
app.use("/report", ReportRoute_1.default);
app.use("/leave", LeaveApplicationRoute_1.default);
app.use('/user', School_1.default);
app.use('/announcements', announcements_1.default);
// Define associations
// UserModel.belongsTo(StudentModel);
HolidaysModel_1.default.belongsTo(UserLoginModel_1.default); // A holiday belongs to a user
AttendanceModel_1.default.belongsTo(UserLoginModel_1.default); // An attendance belongs to a user
AttendanceModel_1.default.belongsTo(studentModel_1.default);
studentModel_1.default.belongsTo(UserLoginModel_1.default);
app.get("/attendance/:year/:month", authenticateStudents_1.default, async (req, res) => {
    try {
        const { year, month } = req.params;
        const studentId = req.decoded.dataValues.id; // Get from authenticated user
        // Calculate date range
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 0); // Last day of month
        const daysInMonth = endDate.getDate();
        const query = `
      WITH DateList AS (
        SELECT TOP (${daysInMonth})
          DATEADD(DAY, number, '${year}-${month}-01') AS Date
        FROM master.dbo.spt_values
        WHERE type = 'P' AND number < ${daysInMonth}
      )
      SELECT 
        CONVERT(date, dl.Date) AS Date,
        CASE 
          WHEN DATENAME(WEEKDAY, dl.Date) = 'Sunday' THEN 'sunday'
          WHEN h.id IS NOT NULL THEN 'holiday'
          WHEN l.id IS NOT NULL AND l.status = 'Approved' THEN 'leave'
          WHEN a.id IS NOT NULL THEN 'present'
          ELSE 'absent'
        END AS Status,
        CASE 
          WHEN DATENAME(WEEKDAY, dl.Date) = 'Sunday' THEN 'Sunday'
          WHEN h.id IS NOT NULL THEN h.name
          WHEN l.id IS NOT NULL AND l.status = 'Approved' THEN l.reason
          WHEN a.id IS NOT NULL THEN 'Present'
          ELSE 'Absent'
        END AS Description
      FROM DateList dl
      LEFT JOIN Attendances a 
        ON CONVERT(date, dl.Date) = CONVERT(date, a.createdAt)
        AND a.studentId = '${studentId}'
      LEFT JOIN Holidays h 
        ON CONVERT(date, dl.Date) = CONVERT(date, h.date)
      LEFT JOIN LeaveApplication l 
        ON CONVERT(date, dl.Date) BETWEEN CONVERT(date, l.startDate) AND CONVERT(date, l.endDate)
        AND l.studentId = '${studentId}'
        AND l.status = 'Approved'
      ORDER BY dl.Date;
    `;
        console.log("Generated SQL:", query); // For debugging
        const results = await connection_1.default.query(query, {
            type: sequelize_1.default.QueryTypes.SELECT,
        });
        res.json(results);
    }
    catch (error) {
        console.error("Error fetching attendance:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
// Sync the models with the database
connection_1.default
    .sync() // Set force to true for development, but be careful in production
    .then(() => {
    // (async () => {
    //   UserModel.create({
    // fullName:'Lone Ubaid',
    //     username: "loneubaid2120@gmail.com",
    //     password:
    //       "$2a$10$FWFcKm8t0aiWFUbyo.LJMeIiz84VZGn4Ip.tBXWT1em.3FIfVJQem",
    //     role: "admin",
    //  isApproved:1
    //   });
    // })();
    app.listen(port, () => {
        console.log(`Example app listening on port ${port}`);
    });
})
    .catch((error) => {
    console.log("Error while connecting to db", error);
});
// Error handling middleware
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((error, _req, res, _next) => {
    return res.json({ message: error.message });
});
//# sourceMappingURL=index.js.map