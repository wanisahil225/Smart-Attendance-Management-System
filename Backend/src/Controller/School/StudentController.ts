import { NextFunction, Request, Response } from "express"
import StudentModel from "../../Models/studentModel"
import { StudentSchemaType } from "../../Schema/StudentRegister";
import {getNextAadhaarDigits } from '../../Helpers/getSixdigitAdhaar'
import checkAdhaarExists from "../../Helpers/CheckAdhaarExits";
import AttendanceModel from "../../Models/AttendanceModel";
import { Op } from "sequelize";
import studentLoginModel from "../../Models/studentLoginModel";
import bcrypt from 'bcrypt'
import * as XLSX from 'xlsx';
import { validate } from 'class-validator';
import { plainToClass } from 'class-transformer';
import csvParser from 'csv-parser';
import * as stream from 'stream';
import HolidayModel from "../../Models/HolidaysModel";
import LeaveApplicationModel from "../../Models/LeaveApplication";
import moment from 'moment-timezone';
class StudentDTO {
  aadhaarNumber: string;
  studentName: string;
  parentage: string;
  class: string;
  phone: string;
  email: string;
  address: string;
  isoTemplate: string;
  profileImage?: string;
}

export const bulkUpload = async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const students: StudentDTO[] = [];
  const errors: any[] = [];

  try {
    const bufferStream = new stream.PassThrough();
    bufferStream.end(req.file.buffer);

    bufferStream
      .pipe(csvParser())
      .on('data', async (row:any) => {
        const studentDto = plainToClass(StudentDTO, {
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

        const validationErrors = await validate(studentDto);

        if (validationErrors.length > 0) {
          errors.push({ row: students.length + 2, errors: validationErrors });
        } else {
          students.push(studentDto);
        }
      })
      .on('end', async () => {
        if (errors.length > 0) {
          return res.status(400).json({ errors });
        }

        // Bulk create students
        await StudentModel.bulkCreate(students as any);

        res.status(200).json({ message: 'Students uploaded successfully' });
      })
      .on('error', (error:any) => {
        console.error('Error processing file:', error);
        res.status(500).json({ error: 'Internal server error' });
      });
  } catch (error) {
    console.error('Error processing file:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};



export const registerStudent = async (
  req: Request<object, object, StudentSchemaType["body"]>,
  res: Response,
  next: NextFunction
) => {
  try {
    // Check for duplicate Aadhaar number
    const existingAadhaar = await StudentModel.findOne({
      where: { aadhaarNumber: req.body.aadhaarNumber }
    });
    if (existingAadhaar) {
      return res.status(409).json({ message: "A student with this Aadhaar number already exists." });
    }

    // Check for duplicate email
    const existingEmail = await StudentModel.findOne({
      where: { email: req.body.email }
    });
    if (existingEmail) {
      return res.status(409).json({ message: "A student with this email address already exists." });
    }

    // Check for duplicate phone
    const existingPhone = await StudentModel.findOne({
      where: { phone: req.body.phone }
    });
    if (existingPhone) {
      return res.status(409).json({ message: "A student with this phone number already exists." });
    }

    let i = 0;
    let adhaarNumber;
    do {
      adhaarNumber = getNextAadhaarDigits(req.body.aadhaarNumber, i);
      const exits = await checkAdhaarExists(adhaarNumber.toString());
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
    console.log("Final aadhaarNumber being stored:", req.body.aadhaarNumber, "type:", typeof req.body.aadhaarNumber);
    // const id = res.locals.user.id;
    console.log(adhaarNumber)
    const response = await StudentModel.create({
      ...req.body,
     adminId: res.locals.user.id
    });
     const hashedPassword = await bcrypt.hash(adhaarNumber.toString(), 10);
    const data = {
      name: req.body.studentName,
      loginID: adhaarNumber,
      password: hashedPassword,
        adminId: res.locals.user.id
    };
    await studentLoginModel.create(data);
    console.log("Registration successful. Application ID:", adhaarNumber?.toString());
    return res.status(200).json({ message: "Student registered successfully", aadhaarNumber: adhaarNumber?.toString(), student: response });
  } catch (error: unknown) {
    console.log("Registration error:", error);
    const errorMessage = error instanceof Error ? error.message : "Registration failed";
    return res.status(500).json({ message: errorMessage });
  }
};
export const deleteStudent =async (req: Request, res: Response, next: NextFunction) => {
    try {
      const studentRecord = await StudentModel.findByPk(req.params.id);
      if (studentRecord) {
        const schoolIddDB = studentRecord.getDataValue('userLoginId');
       
       
        await studentRecord.destroy();
        return res.status(200).json({messgae:'Record Deleted Successfully!!!',record: studentRecord })
      } else {
        return res.status(404).json({message:"Student Record not found!!"})
      }
    } catch (error) {
      next(error)
    }
}
export const getStudent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { aadhaarNumber } = req.params;
    console.log("Looking up student with aadhaarNumber:", aadhaarNumber);

    const student = await StudentModel.findOne({
      where: { aadhaarNumber: String(aadhaarNumber) },
      attributes: ["isoTemplate","id","studentName","parentage","aadhaarNumber"],
    });
    console.log("Student lookup result:", student ? "found" : "not found");
    if (!student)
      return res.status(404).json({message:'Invalid attendance Id'})
    return res.status(200).json({message:'Record found Successfully!!!',student})
  } catch (error) {
    next(error)
  }
}
export const getAllStudents = async (req: Request, res: Response, next: NextFunction) => {
  try {
    let filter:any = {  where : {adminId: res.locals.user.id}}
    if(res.locals.user.role == 'admin')
      filter = {}
    console.log(res.locals.user);
    const students = await StudentModel.findAndCountAll(filter);
    return res.status(200).json(students)
  } catch (error) {
    next(error)
  }
}
export const getStudentById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const response = await StudentModel.findOne({
      where: { id: req.params.id },
      attributes: {
        exclude: ["id", "createdAt", "updatedAt", "userLoginId", "isoTemplate"],
      },
    });
    return res.status(200).json({ message: "Found Successfully!!!", response });
  } catch (error) {
    next(error)
  }
}
export const updateStudentById = async (req: Request, res: Response, next: NextFunction) => {

  try {
    const id = req.params.id;
    const studentRecord = await StudentModel.findByPk(id);
    if (studentRecord) {
      const studentAdminId = studentRecord.getDataValue('adminId');
      const currentAdminId = res.locals.user.id;
      if (studentAdminId && studentAdminId != currentAdminId) {
        return res.status(401).json({ message: 'This student does not belong to your school' })
      }
      
      if (req.body.aadhaarNumber) {
        req.body.aadhaarNumber = req.body.aadhaarNumber.substring(0, 6);
      }
      
      studentRecord.set(req.body);
      await studentRecord.save();
      return res.json({message:'Updated Successfully'})
    } else {
      return res.status(404).json({message:'Invalid student Id'})
    }
  } catch (error) {
    next(error)
  }
}
export const studentPresentToday = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const today = new Date(req.query?.date as any).toISOString().split('T')[0]; 
     const studentPresent = await AttendanceModel.findAndCountAll({
       where: {
         InTime: {
           [Op.gte]: today + "T00:00:00.000Z",
           [Op.lt]: today + "T23:59:59.999Z",
         },
        
       },
       include: [
         {
           model: StudentModel,
           required: false,
           right: true,
           attributes: ["studentName", "parentage"],
         },
       ],
       order:[["InTime","desc"]],
       attributes: ["InTime","outTime"],
     });
     return res.status(200).json({ message:'Found Successfully',students:studentPresent})
   } catch (error) {
    next(error)
   }
 }

// Get monthly attendance for a student
export const getMonthlyAttendance = async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).decoded.id;
    const { year, month } = req.query;

    // Validate required parameters
    if (!year || !month) {
      return res.status(400).json({
        success: false,
        message: "Year and month are required parameters"
      });
    }

    const yearNum = parseInt(year as string);
    const monthNum = parseInt(month as string);

    // Get the first and last day of the month
    const startDate = new Date(yearNum, monthNum - 1, 1);
    const endDate = new Date(yearNum, monthNum, 0);

    // Get student details
    const student = await StudentModel.findByPk(studentId) as any;
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    // Get all attendance records for the month
    const attendanceRecords:any = await AttendanceModel.findAll({
      where: {
        studentId: studentId,
        InTime: {
          [Op.between]: [startDate, endDate]
        }
      },
      order: [['InTime', 'ASC']]
    });

    // Get all holidays for the month
    const holidays = await HolidayModel.findAll({
      where: {
        date: {
          [Op.between]: [startDate, endDate]
        }
      }
    }) as any;

    // Get approved leave applications for the month
    const leaveApplications:any = await LeaveApplicationModel.findAll({
      where: {
        studentId: studentId,
        status: 'Approved',
        [Op.or]: [
          {
            startDate: {
              [Op.between]: [startDate, endDate]
            }
          },
          {
            endDate: {
              [Op.between]: [startDate, endDate]
            }
          },
          {
            [Op.and]: [
              {
                startDate: {
                  [Op.lte]: startDate
                }
              },
              {
                endDate: {
                  [Op.gte]: endDate
                }
              }
            ]
          }
        ]
      }
    });

    // Create a map for quick lookup
    const attendanceMap = new Map();
    attendanceRecords.forEach((record:any) => {
      const date = new Date(record.InTime).toDateString();
      attendanceMap.set(date, record);
    });

    const holidayMap = new Map();
    holidays.forEach((holiday:any) => {
      const date = new Date(holiday.date).toDateString();
      holidayMap.set(date, holiday);
    });

    // Create leave date ranges
    const leaveDates = new Set();
    leaveApplications.forEach((leave:any) => {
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
      const momentDate = moment(currentDate).tz('Asia/Kolkata');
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
        const leaveApp = leaveApplications.find((leave:any) => {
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
    const attendancePercentage = workingDays > 0 ? ((presentDays / workingDays) * 100).toFixed(2) : 0 as any;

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

  } catch (error) {
    console.error('Error fetching monthly attendance:', error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Download attendance as CSV
export const downloadAttendanceCSV = async (req: Request, res: Response) => {
  try {
    const studentId = (req as any).decoded.id;
    const { year, month } = req.query;

    // Validate required parameters
    if (!year || !month) {
      return res.status(400).json({
        success: false,
        message: "Year and month are required parameters"
      });
    }

    const yearNum = parseInt(year as string);
    const monthNum = parseInt(month as string);

    // Get the first and last day of the month
    const startDate = new Date(yearNum, monthNum - 1, 1);
    const endDate = new Date(yearNum, monthNum, 0);

    // Get student details
    const student = await StudentModel.findByPk(studentId) as any;
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    // Get all attendance records for the month
    const attendanceRecords = await AttendanceModel.findAll({
      where: {
        studentId: studentId,
        InTime: {
          [Op.between]: [startDate, endDate]
        }
      },
      order: [['InTime', 'ASC']]
    }) as any;

    // Get all holidays for the month
    const holidays = await HolidayModel.findAll({
      where: {
        date: {
          [Op.between]: [startDate, endDate]
        }
      }
    }) as any;

    // Get approved leave applications for the month
    const leaveApplications = await LeaveApplicationModel.findAll({
      where: {
        studentId: studentId,
        status: 'Approved',
        [Op.or]: [
          {
            startDate: {
              [Op.between]: [startDate, endDate]
            }
          },
          {
            endDate: {
              [Op.between]: [startDate, endDate]
            }
          },
          {
            [Op.and]: [
              {
                startDate: {
                  [Op.lte]: startDate
                }
              },
              {
                endDate: {
                  [Op.gte]: endDate
                }
              }
            ]
          }
        ]
      }
    }) as any;

    // Create maps for quick lookup
    const attendanceMap = new Map();
    attendanceRecords.forEach((record:any) => {
      const date = new Date(record.InTime).toDateString();
      attendanceMap.set(date, record);
    });

    const holidayMap = new Map();
    holidays.forEach((holiday:any) => {
      const date = new Date(holiday.date).toDateString();
      holidayMap.set(date, holiday);
    });

    // Create leave date ranges
    const leaveDates = new Set();
    leaveApplications.forEach((leave:any) => {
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
        const leaveApp = leaveApplications.find((leave:any) => {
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

  } catch (error) {
    console.error('Error downloading attendance CSV:', error);
    res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};


// Get unique classes
export const getClasses = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const classes = await StudentModel.findAll({
      attributes: ['class'],
      group: ['class'],
      order: [['class', 'ASC']],
    });
    
    const uniqueClasses = classes.map((item:any) => item.class);
    
    return res.status(200).json({ 
      message: 'Classes found successfully', 
      classes: uniqueClasses 
    });
  } catch (error) {
    next(error);
  }
};

// Get students by class
export const getStudentsByClass = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { class: className } = req.query;
    
    if (!className) {
      return res.status(400).json({ message: 'Class parameter is required' });
    }
    
    const students = await StudentModel.findAll({
      where: { class: className },
      attributes: ['id', 'studentName', 'parentage', 'class'],
      order: [['studentName', 'ASC']],
    });
    
    return res.status(200).json({ 
      message: 'Students found successfully', 
      students 
    });
  } catch (error) {
    next(error);
  }
};

// Get monthly report for a specific student
export const getMonthlyReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { studentId, year, month } = req.query;
    
    if (!studentId || !year || !month) {
      return res.status(400).json({ 
        message: 'Student ID, year, and month are required' 
      });
    }
    
    // Get student details
    const student = await StudentModel.findByPk(studentId as string) as any;
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    
    // Calculate date range for the month
    const startDate = moment(`${year}-${month}-01`).startOf('month');
    const endDate = moment(`${year}-${month}-01`).endOf('month');
    
    // Get all dates in the month
    const datesInMonth = [];
    let currentDate = startDate.clone();
    
    while (currentDate.isSameOrBefore(endDate)) {
      datesInMonth.push(currentDate.format('YYYY-MM-DD'));
      currentDate.add(1, 'day');
    }
    
    // Get attendance records for the month
    const attendanceRecords = await AttendanceModel.findAll({
      where: {
        studentId: studentId,
        InTime: {
          [Op.gte]: startDate.toDate(),
          [Op.lte]: endDate.toDate(),
        },
      },
      order: [['InTime', 'ASC']],
    });
    
    // Get holidays for the month
    const holidays = await HolidayModel.findAll({
      where: {
        date: {
          [Op.gte]: startDate.toDate(),
          [Op.lte]: endDate.toDate(),
        },
      },
    });
    
    // Get approved leave applications for the month
    const leaveApplications = await LeaveApplicationModel.findAll({
      where: {
        studentId: studentId,
        status: 'Approved',
        [Op.or]: [
          {
            startDate: {
              [Op.between]: [startDate.toDate(), endDate.toDate()],
            },
          },
          {
            endDate: {
              [Op.between]: [startDate.toDate(), endDate.toDate()],
            },
          },
          {
            [Op.and]: [
              { startDate: { [Op.lte]: startDate.toDate() } },
              { endDate: { [Op.gte]: endDate.toDate() } },
            ],
          },
        ],
      },
    });
    
    // Create maps for quick lookup
    const attendanceMap = new Map();
    attendanceRecords.forEach((record:any) => {
      const date = moment(record.InTime).format('YYYY-MM-DD');
      attendanceMap.set(date, record);
    });
    
    const holidayMap = new Map();
    holidays.forEach((holiday:any) => {
      const date = moment(holiday.date).format('YYYY-MM-DD');
      holidayMap.set(date, holiday);
    });
    
    // Create leave date ranges
    const leaveDates = new Set();
    const leaveReasons = new Map();
    
    leaveApplications.forEach((leave:any) => {
      const leaveStart = moment(leave.startDate);
      const leaveEnd = moment(leave.endDate);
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
      } else if (isOnLeave) {
        status = 'Leave';
        leaveReason = leaveReasons.get(date);
      } else if (attendance) {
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
        year: parseInt(year as string),
        month: parseInt(month as string),
        monthName: moment(`${year}-${month}-01`).format('MMMM'),
      },
    });
  } catch (error) {
    next(error);
  }
};

// Get attendance summary for multiple students (optional - for class-wise reports)
export const getClassAttendanceSummary = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { class: className, year, month } = req.query;
    
    if (!className || !year || !month) {
      return res.status(400).json({ 
        message: 'Class, year, and month are required' 
      });
    }
    
    // Get all students in the class
    const students = await StudentModel.findAll({
      where: { class: className },
      attributes: ['id', 'studentName', 'parentage'],
      order: [['studentName', 'ASC']],
    });
    
    if (students.length === 0) {
      return res.status(404).json({ message: 'No students found in this class' });
    }
    
    // Calculate date range for the month
    const startDate = moment(`${year}-${month}-01`).startOf('month');
    const endDate = moment(`${year}-${month}-01`).endOf('month');
    const totalDaysInMonth = endDate.date();
    
    // Get holidays for the month
    const holidays = await HolidayModel.findAll({
      where: {
        date: {
          [Op.gte]: startDate.toDate(),
          [Op.lte]: endDate.toDate(),
        },
      },
    });
    
    const holidayDays = holidays.length;
    const workingDays = totalDaysInMonth - holidayDays;
    
    // Get attendance data for all students
    const studentIds = students.map((s:any) => s.id);
    
    const attendanceRecords = await AttendanceModel.findAll({
      where: {
        studentId: {
          [Op.in]: studentIds,
        },
        InTime: {
          [Op.gte]: startDate.toDate(),
          [Op.lte]: endDate.toDate(),
        },
      },
      include: [
        {
          model: StudentModel,
          attributes: ['studentName', 'parentage'],
        },
      ],
    });
    
    // Get leave applications for all students
    const leaveApplications = await LeaveApplicationModel.findAll({
      where: {
        studentId: {
          [Op.in]: studentIds,
        },
        status: 'Approved',
        [Op.or]: [
          {
            startDate: {
              [Op.between]: [startDate.toDate(), endDate.toDate()],
            },
          },
          {
            endDate: {
              [Op.between]: [startDate.toDate(), endDate.toDate()],
            },
          },
          {
            [Op.and]: [
              { startDate: { [Op.lte]: startDate.toDate() } },
              { endDate: { [Op.gte]: endDate.toDate() } },
            ],
          },
        ],
      },
      include: [
        {
          model: StudentModel,
          attributes: ['studentName'],
        },
      ],
    });
    
    // Calculate summary for each student
    const studentSummaries = students.map((student:any) => {
      // Count present days
      const presentDays = attendanceRecords.filter(
        (record:any) => record.studentId === student.id
      ).length;
      
      // Count leave days
      let leaveDays = 0;
      leaveApplications.forEach((leave:any) => {
        if (leave.studentId === student.id) {
          const leaveStart = moment.max(moment(leave.startDate), startDate);
          const leaveEnd = moment.min(moment(leave.endDate), endDate);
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
        year: parseInt(year as string),
        month: parseInt(month as string),
        monthName: moment(`${year}-${month}-01`).format('MMMM'),
        totalDaysInMonth,
        holidayDays,
        workingDays,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Export attendance data for a specific date range (bonus feature)
export const getAttendanceByDateRange = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { startDate, endDate, class: className } = req.query;
    
    if (!startDate || !endDate) {
      return res.status(400).json({ 
        message: 'Start date and end date are required' 
      });
    }
    
    const start = moment(startDate as string).startOf('day');
    const end = moment(endDate as string).endOf('day');
    
    if (!start.isValid() || !end.isValid()) {
      return res.status(400).json({ message: 'Invalid date format' });
    }
    
    if (start.isAfter(end)) {
      return res.status(400).json({ message: 'Start date must be before end date' });
    }
    
    // Build where clause for students
    const studentWhere: any = {};
    if (className) {
      studentWhere.class = className;
    }
    
    // Get attendance records
    const attendanceRecords = await AttendanceModel.findAll({
      where: {
        InTime: {
          [Op.gte]: start.toDate(),
          [Op.lte]: end.toDate(),
        },
      },
      include: [
        {
          model: StudentModel,
          where: studentWhere,
          attributes: ['studentName', 'parentage', 'class'],
        },
      ],
      order: [['InTime', 'DESC']],
    });
    
    // Format the response
    const formattedRecords = attendanceRecords.map((record:any) => ({
      studentId: record.studentId,
      studentName: record.student?.studentName || 'N/A',
      parentage: record.student?.parentage || 'N/A',
      class: record.student?.class || 'N/A',
      inTime: record.InTime,
      outTime: record.outTime,
      date: moment(record.InTime).format('YYYY-MM-DD'),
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
  } catch (error) {
    next(error);
  }
};