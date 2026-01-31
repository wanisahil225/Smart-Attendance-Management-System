import express, { NextFunction, Request, Response } from "express";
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
app.use("/school", studentRouter);
app.use("/report", reportRouter);
app.use("/leave", LeaveRouter);
app.use('/user',userRoutes)
app.use('/announcements',annoumentRoutes)
// Define associations
// UserModel.belongsTo(StudentModel);

HolidayModel.belongsTo(UserModel); // A holiday belongs to a user
AttendanceModel.belongsTo(UserModel); // An attendance belongs to a user
AttendanceModel.belongsTo(StudentModel)
StudentModel.belongsTo(UserModel)
app.get("/attendance/:year/:month",validateStudentToken, async (req:any, res) => {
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
    const results = await sequelize.query(query, {
      type: Sequelize.QueryTypes.SELECT,
    });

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
    //fullName:'Lone Ubaid',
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
  return res.json({ message: error.message });
});
