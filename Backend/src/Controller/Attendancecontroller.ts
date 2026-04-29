import { Request, Response } from "express";
import AttendanceModel from "../Models/AttendanceModel";
import StudentModel from "../Models/studentModel";
import TimetableModel from "../Models/TimetableModel";
import { Op } from "sequelize";

// ─── CONFIGURABLE TIME WINDOWS (in minutes) ───
const CHECKIN_WINDOW_MINUTES = 10;   // Check-in allowed only in first 10 minutes of period
const CHECKOUT_WINDOW_MINUTES = 5;   // Check-out allowed only in last 5 minutes of period

/**
 * Helper: Convert "HH:MM:SS" string to total minutes since midnight
 */
function timeToMinutes(timeStr: string): number {
  const parts = timeStr.split(":").map(Number);
  return parts[0] * 60 + parts[1] + (parts[2] || 0) / 60;
}

export const markAttendance = async (req: Request, res: Response) => {
  try {
    const studentId = req.params.id || req.body.studentId;

    if (!studentId) {
      return res.status(400).json({
        message: "Student ID missing"
      });
    }

    // STEP 1: Find student
    const student: any = await StudentModel.findOne({
      where: { id: studentId }
    });

    if (!student) {
      return res.status(404).json({
        message: "Student not found"
      });
    }

    const firstName = student.studentName || student.name || '';
    const lastName = student.parentage || '';
    const studentName = `${firstName} ${lastName}`.trim();

    // STEP 2: Find today's CURRENT period based on time
    const now = new Date();
    const today = now.toLocaleString("en-US", { weekday: "long" });

    const hours = now.getHours().toString().padStart(2, "0");
    const minutes = now.getMinutes().toString().padStart(2, "0");
    const seconds = now.getSeconds().toString().padStart(2, "0");
    const currentTimeStr = `${hours}:${minutes}:${seconds}`;
    const currentMinutes = timeToMinutes(currentTimeStr);

    console.log(`Attendance: day=${today}, time=${currentTimeStr}, student=${studentName}`);

    // Find the period where current time falls between startTime and endTime
    const timetable: any = await TimetableModel.findOne({
      where: {
        day: today,
        startTime: { [Op.lte]: currentTimeStr },
        endTime: { [Op.gte]: currentTimeStr }
      }
    });

    if (!timetable) {
      const allPeriodsToday: any = await TimetableModel.findAll({
        where: { day: today },
        order: [["period", "ASC"]],
        attributes: ["period", "subject", "startTime", "endTime"]
      });

      if (allPeriodsToday.length === 0) {
        return res.status(400).json({
          message: `No classes scheduled for ${today}`,
          attendance: { studentName }
        });
      }

      return res.status(400).json({
        message: `No class is running right now (${currentTimeStr}). Check the timetable.`,
        attendance: {
          studentName,
          todaySchedule: allPeriodsToday.map((p: any) => ({
            period: p.period, subject: p.subject, time: `${p.startTime} - ${p.endTime}`
          }))
        }
      });
    }

    const subjectName = timetable.subject || `Period ${timetable.period}`;
    const periodStart = timeToMinutes(timetable.startTime);
    const periodEnd = timeToMinutes(timetable.endTime);

    // ─── TIME WINDOW CALCULATIONS ───
    const checkinDeadline = periodStart + CHECKIN_WINDOW_MINUTES;  // e.g., 9:00 + 10 = 9:10
    const checkoutOpensAt = periodEnd - CHECKOUT_WINDOW_MINUTES;   // e.g., 10:00 - 5 = 9:55

    const isInCheckinWindow = currentMinutes >= periodStart && currentMinutes <= checkinDeadline;
    const isInCheckoutWindow = currentMinutes >= checkoutOpensAt && currentMinutes <= periodEnd;

    // STEP 3: Check existing attendance for THIS PERIOD TODAY
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const existingAttendance: any = await AttendanceModel.findOne({
      where: {
        studentId,
        period: timetable.period,
        InTime: { [Op.between]: [startOfDay, endOfDay] }
      }
    });

    // ─── CASE 1: NO EXISTING ATTENDANCE → CHECK IN ───
    if (!existingAttendance) {
      if (!isInCheckinWindow) {
        const deadlineStr = `${Math.floor(checkinDeadline / 60)}:${String(Math.round(checkinDeadline % 60)).padStart(2, "0")}`;
        return res.status(400).json({
          message: `Check-in window closed! Check-in is only allowed from ${timetable.startTime.slice(0, 5)} to ${deadlineStr} for ${subjectName}.`,
          attendance: {
            studentName,
            period: timetable.period,
            subject: subjectName
          }
        });
      }

      const attendance: any = await AttendanceModel.create({
        studentId,
        timetableId: timetable.id,
        subjectId: timetable.subjectId,
        period: timetable.period,
        InTime: new Date()
      });

      console.log(`✅ Checked in: ${studentName} → Period ${timetable.period} (${subjectName})`);

      return res.json({
        message: `Checkin Successful for ${subjectName}! Check-out will open at ${timetable.endTime.slice(0, 5)} (last ${CHECKOUT_WINDOW_MINUTES} mins).`,
        attendance: {
          studentName,
          period: timetable.period,
          subject: subjectName,
          InTime: attendance.InTime,
          outTime: null
        }
      });
    }

    // ─── CASE 2: ALREADY CHECKED IN, NO CHECK-OUT YET → CHECK OUT ───
    if (!existingAttendance.outTime) {
      if (!isInCheckoutWindow) {
        const opensStr = `${Math.floor(checkoutOpensAt / 60)}:${String(Math.round(checkoutOpensAt % 60)).padStart(2, "0")}`;
        return res.json({
          message: `Check-out not available yet! You must attend ${subjectName} until ${opensStr}. Check-out opens in the last ${CHECKOUT_WINDOW_MINUTES} minutes of this period.`,
          attendance: {
            studentName,
            period: timetable.period,
            subject: subjectName,
            InTime: existingAttendance.InTime,
            outTime: null
          }
        });
      }

      existingAttendance.outTime = new Date();
      await existingAttendance.save();

      console.log(`✅ Checked out: ${studentName} → Period ${timetable.period} (${subjectName})`);

      return res.json({
        message: `Checkout Successful for ${subjectName}! Attendance complete.`,
        attendance: {
          studentName,
          period: timetable.period,
          subject: subjectName,
          InTime: existingAttendance.InTime,
          outTime: existingAttendance.outTime
        }
      });
    }

    // ─── CASE 3: BOTH CHECK-IN AND CHECK-OUT DONE ───
    return res.json({
      message: `Attendance already completed for Period ${timetable.period} (${subjectName})`,
      attendance: {
        studentName,
        period: timetable.period,
        subject: subjectName,
        InTime: existingAttendance.InTime,
        outTime: existingAttendance.outTime
      }
    });

  } catch (error) {
    console.error("Attendance Error:", error);
    return res.status(500).json({
      message: "Server error"
    });
  }
};