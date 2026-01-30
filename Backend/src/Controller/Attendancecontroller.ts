import StudentModel from '../Models/studentModel';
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
    AND [Attendance].[inTime] >= N'${today + "T00:00:00.000Z"}'  
    AND  [Attendance].[inTime] < N'${today + "T23:59:59.999Z"}'`),

    replacements: {
      userLoginId,
      studentId,
      today,
    },
    include: [
      {
        model: StudentModel,
        attributes: ["id", "studentname", "phone"],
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
    AND [Attendance].[inTime] >= N'${today + "T00:00:00.000Z"}'  
    AND  [Attendance].[inTime] < N'${today + "T23:59:59.999Z"}'`),

   replacements: {
     userLoginId,
     studentId,
     today,
   },
   include: [
     {
       model: StudentModel,
       attributes: ["id", "studentname","phone"],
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