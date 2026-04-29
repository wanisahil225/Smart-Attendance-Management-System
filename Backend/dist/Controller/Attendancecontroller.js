"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.markAttendance = void 0;
const studentModel_1 = __importDefault(require("../Models/studentModel"));
const AttendanceModel_1 = __importDefault(require("../Models/AttendanceModel"));
const TimetableModel_1 = __importDefault(require("../Models/TimetableModel"));
const sequelize_1 = require("sequelize");
const getCurrenttime_1 = __importDefault(require("../utils/getCurrenttime"));
const markAttendance = async (req, res, next) => {
    try {
        const studentId = req.params.id;
        const userLoginId = res.locals.user.id;
        const now = new Date();
        // -----------------------
        // DUPLICATE SCAN PROTECTION
        // -----------------------
        const lastScan = await AttendanceModel_1.default.findOne({
            where: { studentId },
            order: [["InTime", "DESC"]],
        });
        if (lastScan) {
            const diff = now.getTime() -
                new Date(lastScan.getDataValue("InTime")).getTime();
            if (diff < 10000) {
                return res.status(200).json({
                    message: "Duplicate scan ignored",
                });
            }
        }
        // -----------------------
        // TODAY RANGE
        // -----------------------
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);
        const todayEnd = new Date();
        todayEnd.setHours(23, 59, 59, 999);
        // -----------------------
        // CURRENT DAY + TIME
        // -----------------------
        const currentDay = now.toLocaleString("en-US", {
            weekday: "long",
        });
        const currentTime = now.toTimeString().slice(0, 8);
        // -----------------------
        // FIND CURRENT CLASS
        // -----------------------
        const timetable = await TimetableModel_1.default.findOne({
            where: {
                day: currentDay,
                startTime: { [sequelize_1.Op.lte]: currentTime },
                endTime: { [sequelize_1.Op.gte]: currentTime },
            },
            order: [["startTime", "ASC"]],
        });
        if (!timetable) {
            return res.status(200).json({
                message: "No class scheduled at this time",
            });
        }
        const timetableData = timetable.toJSON();
        // -----------------------
        // FIND STUDENT
        // -----------------------
        const student = await studentModel_1.default.findOne({
            where: { id: studentId },
            attributes: ["id", "studentName", "phone"],
        });
        if (!student) {
            return res.status(404).json({
                message: "Student not found",
            });
        }
        const studentData = student.toJSON();
        // -----------------------
        // FIND ATTENDANCE FOR THIS PERIOD
        // -----------------------
        const attendance = await AttendanceModel_1.default.findOne({
            where: {
                studentId: studentId,
                timetableId: timetableData.id,
                InTime: {
                    [sequelize_1.Op.between]: [todayStart, todayEnd],
                },
            },
        });
        // -----------------------
        // CHECK OUT
        // -----------------------
        if (attendance) {
            if (!attendance.outTime) {
                attendance.set({
                    outTime: now,
                });
                await attendance.save();
                console.log("Checkout done for:", studentData.studentName);
                (0, getCurrenttime_1.default)(studentData.phone, false);
                return res.status(200).json({
                    message: `Checkout Successful - Period ${timetableData.period}`,
                    attendance,
                    student: studentData,
                    period: timetableData.period,
                    subject: timetableData.subject,
                });
            }
            return res.status(200).json({
                message: "Attendance already completed for this period",
                attendance,
                student: studentData,
            });
        }
        // -----------------------
        // CHECK IN
        // -----------------------
        const newAttendance = await AttendanceModel_1.default.create({
            userLoginId: userLoginId,
            studentId: studentId,
            timetableId: timetableData.id,
            subjectId: timetableData.subjectId,
            period: timetableData.period,
            InTime: now,
            outTime: null,
        });
        console.log("Checkin done for:", studentData.studentName);
        (0, getCurrenttime_1.default)(studentData.phone);
        return res.status(200).json({
            message: `Checkin Successful - Period ${timetableData.period}`,
            attendance: newAttendance,
            student: studentData,
            period: timetableData.period,
            subject: timetableData.subject,
        });
    }
    catch (error) {
        console.error("Attendance Error:", error);
        next(error);
    }
};
exports.markAttendance = markAttendance;
/*import StudentModel from '../Models/studentModel';
import AttendanceModel from '../Models/AttendanceModel';
import TimetableModel from '../Models/TimetableModel';
import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import sendTimeSms from '../utils/getCurrenttime';

export const markAttendance = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {

    const studentId = req.params.id;
    const userLoginId = res.locals.user.id;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const now = new Date();

    // -----------------------
    // FIND TODAY'S ATTENDANCE
    // -----------------------

    const attendance = await AttendanceModel.findOne({
      where: {
        userLoginId: userLoginId,
        studentId: studentId,
        InTime: {
          [Op.between]: [todayStart, todayEnd],
        },
      },
      include: [
        {
          model: StudentModel,
          attributes: ["id", "studentName", "phone"],
        },
      ],
    });

    // -----------------------
    // CHECK OUT LOGIC
    // -----------------------

    if (attendance) {

      if (!(attendance as any).outTime) {

        attendance.set({
          outTime: new Date(),
        } as any);

        await attendance.save();

        const value = attendance.toJSON();

        console.log("Checkout done for:", value.student.studentName);

        sendTimeSms(value.student.phone, false);

        return res.status(200).json({
          message: "Checkout Successful",
          attendance,
        });

      } else {

        return res.status(200).json({
          message: "Attendance already completed for today",
          attendance,
        });

      }

    }

    // -----------------------
    // FIND CURRENT TIMETABLE
    // -----------------------

    const currentDay = now.toLocaleString("en-US", { weekday: "long" });
    const currentTime = now.toTimeString().slice(0, 8);

    const timetable = await TimetableModel.findOne({
      where: {
        day: currentDay,
        startTime: {
          [Op.lte]: currentTime,
        },
        endTime: {
          [Op.gte]: currentTime,
        },
      },
    });

    const timetableData = timetable?.dataValues;

    // -----------------------
    // CHECK IN LOGIC
    // -----------------------

    await AttendanceModel.create({
      userLoginId: userLoginId,
      studentId: studentId,
      timetableId: timetableData?.id || null,
      subjectId: timetableData?.subjectId || null,
      period: timetableData?.period || null,
      InTime: now,
      outTime: null,
    });

    const newAttendance = await AttendanceModel.findOne({
      where: {
        userLoginId: userLoginId,
        studentId: studentId,
        InTime: {
          [Op.between]: [todayStart, todayEnd],
        },
      },
      include: [
        {
          model: StudentModel,
          attributes: ["id", "studentName", "phone"],
        },
      ],
    });

    const value = newAttendance?.toJSON();

    console.log("Checkin done for:", value?.student.studentName);

    sendTimeSms(value?.student.phone);

    return res.status(200).json({
      message: "Checkin Successful",
      attendance: newAttendance,
      period: timetableData?.period || null,
      subjectId: timetableData?.subjectId || null,
    });

  } catch (error) {

    console.error("Attendance Error:", error);
    next(error);

  }
}; */
/*import StudentModel from '../Models/studentModel';
import AttendanceModel from '../Models/AttendanceModel';
import { Request, Response, NextFunction } from 'express';
import { Op } from 'sequelize';
import sendTimeSms from '../utils/getCurrenttime';

export const markAttendance = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {

    const studentId = req.params.id;
    const userLoginId = res.locals.user.id;

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    // Find today's attendance
    const attendance = await AttendanceModel.findOne({
      where: {
        userLoginId: userLoginId,
        studentId: studentId,
        InTime: {
          [Op.between]: [todayStart, todayEnd],
        },
      },
      include: [
        {
          model: StudentModel,
          attributes: ["id", "studentName", "phone"],
        },
      ],
    });

    // -----------------------
    // CHECK OUT LOGIC
    // -----------------------
    if (attendance) {

      if (!(attendance as any).outTime) {

        attendance.set({
          outTime: new Date(),
        } as any);

        await attendance.save();

        const value = attendance.toJSON();

        console.log("Checkout done for:", value.student.studentName);

        // SMS Service
        sendTimeSms(value.student.phone, false);

        return res.status(200).json({
          message: "Checkout Successful",
          attendance,
        });

      } else {

        return res.status(200).json({
          message: "Attendance already completed for today",
          attendance,
        });

      }

    }

    // -----------------------
    // CHECK IN LOGIC
    // -----------------------

    await AttendanceModel.create({
      userLoginId: userLoginId,
      studentId: studentId,
      InTime: new Date(),
      outTime: null,
    });

    const newAttendance = await AttendanceModel.findOne({
      where: {
        userLoginId: userLoginId,
        studentId: studentId,
        InTime: {
          [Op.between]: [todayStart, todayEnd],
        },
      },
      include: [
        {
          model: StudentModel,
          attributes: ["id", "studentName", "phone"],
        },
      ],
    });

    const value = newAttendance?.toJSON();

    console.log("Checkin done for:", value?.student.studentName);

    // SMS Service
    sendTimeSms(value?.student.phone);

    return res.status(200).json({
      message: "Checkin Successful",
      attendance: newAttendance,
    });

  } catch (error) {

    console.error("Attendance Error:", error);
    next(error);

  }
};

*/
/*import StudentModel from '../Models/studentModel';
import TimetableModel from "../Models/TimetableModel";
import AttendanceModel from '../Models/AttendanceModel';
import { Request, Response, NextFunction } from 'express'
import { Op ,literal} from 'sequelize';
import sendTimeSms from '../utils/getCurrenttime'
export const markAttendance = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    
    const studentId = req.params.id;
    const userLoginId = res.locals.user.id;
    // const today = 25;
    const today = new Date().toISOString().split("T")[0];
  const attendance = await AttendanceModel.findOne({
    where: literal(`
    [Attendance].[userLoginId] = N'${userLoginId}'
    AND [Attendance].[studentId] = N'${studentId}'
    AND [Attendance].[InTime] >= N'${today + "T00:00:00.000Z"}'
    AND  [Attendance].[InTime] < N'${today + "T23:59:59.999Z"}'`),
    

    replacements: {
      userLoginId,
      studentId,
      today,
    },
    include: [
      {
        model: StudentModel,
        attributes: ["id", "studentName", "phone"],
      },
    ],
  });
    if (attendance) {
     const value = attendance.toJSON();
     console.log(value.student.phone, " is phone");
     sendTimeSms(value.student.phone,false);
      console.log("Found")
      attendance.set({
        outTime: new Date()
      })
     await attendance.save();
  return res.status(200).json({ message: "Successfull", attendance });

    }
    else {
      console.log("Not found", userLoginId,
      studentId,
      new Date(),
      null,)
    await AttendanceModel.create({
      userLoginId,
      studentId,
      InTime: new Date(),
      outTime: null,
    });
 const attendance = await AttendanceModel.findOne({
   where: literal(`
    [Attendance].[userLoginId] = N'${userLoginId}'
    AND [Attendance].[studentId] = N'${studentId}'
    AND [Attendance].[InTime] >= N'${today + "T00:00:00.000Z"}'
    AND  [Attendance].[InTime] < N'${today + "T23:59:59.999Z"}'`),

   replacements: {
     userLoginId,
     studentId,
     today,
   },
   include: [
     {
       model: StudentModel,
       attributes: ["id", "studentName","phone"],
     },
    ],
 });
      const value = attendance.toJSON();
      console.log(value)
      console.log(value.student.phone, " is phone");
      // Sms Service
     sendTimeSms(value.student.phone);
      
  return res.status(200).json({ message:'Successfull',attendance})
}
 
  } catch (error) {
    console.error("Error:", error);
    next(error);
  }
};

*/
//# sourceMappingURL=Attendancecontroller.js.map