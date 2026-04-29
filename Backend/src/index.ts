import express, { NextFunction, Request, Response } from "express";
import "./db/associations";
import config from "config";
import bodyParser from "body-parser";
import sequelize from "./db/connection";
const port = config.get<number>("port");
import cors from "cors";
const app = express();
app.use(bodyParser.json());
app.use(cors());
import { studentRouter } from "./Routes/School/student";
import HolidayModel from "./Models/HolidaysModel";
import UserModel from "./Models/UserLoginModel";
import StudentModel from "./Models/studentModel";
import AttendanceModel from "./Models/AttendanceModel"; // Corrected import path
import reportRouter from './Routes/School/ReportRoute'
import LeaveRouter from './Routes/School/LeaveApplicationRoute'
import Sequelize from 'sequelize'
import userRoutes from './Routes/School/School'
import annoumentRoutes from './Routes/School/announcements'
import validateStudentToken from "./MiddleWare/authenticateStudents";
import LeaveApplicationModel from "./Models/LeaveApplication";
import timetableRouter from './Routes/School/timetableRoutes';
app.use("/school", studentRouter);
app.use("/report", reportRouter);
app.use("/leave", LeaveRouter);
app.use('/user',userRoutes)
app.use('/announcements',annoumentRoutes)
app.use('/timetable', timetableRouter)
// Define associations
// UserModel.belongsTo(StudentModel);

HolidayModel.belongsTo(UserModel); // A holiday belongs to a user
AttendanceModel.belongsTo(UserModel); // An attendance belongs to a user
AttendanceModel.belongsTo(StudentModel)
StudentModel.belongsTo(UserModel)
app.get("/attendance/:year/:month",validateStudentToken, async (req:any, res) => {
  try {
    const { year, month } = req.params;
    const studentId = req.decoded.id; // Get from authenticated user (fixed: was dataValues.id)

    // Calculate date range
    const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(month), 0); // Last day of month
    const daysInMonth = endDate.getDate();

    // Get attendance records for the month
    const attendanceRecords = await AttendanceModel.findAll({
      where: {
        studentId: studentId,
        InTime: {
          [Sequelize.Op.gte]: startDate,
          [Sequelize.Op.lte]: endDate,
        },
      },
    }) as any[];

    // Get holidays for the month
    const holidays = await HolidayModel.findAll({
      where: {
        date: {
          [Sequelize.Op.gte]: startDate,
          [Sequelize.Op.lte]: endDate,
        },
      },
    }) as any[];

    // Get approved leave applications for the month
    const leaveApplications = await LeaveApplicationModel.findAll({
      where: {
        studentId: studentId,
        status: 'Approved',
        [Sequelize.Op.or]: [
          {
            startDate: {
              [Sequelize.Op.between]: [startDate, endDate],
            },
          },
          {
            endDate: {
              [Sequelize.Op.between]: [startDate, endDate],
            },
          },
          {
            [Sequelize.Op.and]: [
              { startDate: { [Sequelize.Op.lte]: startDate } },
              { endDate: { [Sequelize.Op.gte]: endDate } },
            ],
          },
        ],
      },
    }) as any[];

    // Create lookup maps
    const attendanceMap = new Map();
    attendanceRecords.forEach((record: any) => {
      const date = new Date(record.InTime).toISOString().split('T')[0];
      attendanceMap.set(date, record);
    });

    const holidayMap = new Map();
    holidays.forEach((holiday: any) => {
      const date = new Date(holiday.date).toISOString().split('T')[0];
      holidayMap.set(date, holiday);
    });

    // Create leave date set
    const leaveDates = new Map();
    leaveApplications.forEach((leave: any) => {
      const leaveStart = new Date(leave.startDate);
      const leaveEnd = new Date(leave.endDate);
      for (let d = new Date(leaveStart); d <= leaveEnd; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        leaveDates.set(dateStr, leave.reason || 'Approved Leave');
      }
    });

    // Generate results for each day
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const results = [];
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(parseInt(year), parseInt(month) - 1, day);
      const dateStr = currentDate.toISOString().split('T')[0];
      const dayOfWeek = currentDate.getDay(); // 0 = Sunday

      let status: string;
      let description: string;

      if (dayOfWeek === 0) {
        status = 'sunday';
        description = 'Sunday';
      } else if (holidayMap.has(dateStr)) {
        status = 'holiday';
        description = holidayMap.get(dateStr).name || 'Holiday';
      } else if (leaveDates.has(dateStr)) {
        status = 'leave';
        description = leaveDates.get(dateStr);
      } else if (attendanceMap.has(dateStr)) {
        status = 'present';
        description = 'Present';
      } else if (currentDate > today) {
        status = 'upcoming';
        description = 'Upcoming';
      } else {
        status = 'absent';
        description = 'Absent';
      }

      results.push({
        Date: dateStr,
        Status: status,
        Description: description,
      });
    }

    res.json(results);
  } catch (error) {
    console.error("Error fetching attendance:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
// Sync the models with the database
sequelize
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
app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Global error handler:", error.message);
  return res.status(500).json({ message: error.message });
});
