import LeaveApplicationModel from "../../Models/LeaveApplication";
import AttendanceModel from "../../Models/AttendanceModel";
import StudentModel from "../../Models/studentModel";
import { Response,Request,NextFunction } from "express";
import { Op } from "sequelize";
import sequelize from "sequelize";
// Add this to your student controller
export const getClasses = async (req: Request, res: Response) => {
  try {
    const classes = await StudentModel.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('class')), 'class']],
      order: [['class', 'ASC']]
    }) as any;
    res.json(classes.map((c:any )=> c.class));
  } catch (error) {
    console.error('Error fetching classes:', error);
    res.json([]);
  }
};
export const todayReport = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const selectedDate = req.query.date 
      ? new Date(req.query.date as string).toISOString().split('T')[0] 
      : new Date().toISOString().split('T')[0];

    const classFilter = req.query.class ? req.query.class as string : null;

    // Base student filter
    const studentWhere: any = {};
    if (classFilter) studentWhere.class = classFilter;

    // 1. Get total students
    const total = await StudentModel.count({ where: studentWhere });

    // 2. Count present students
    const present = await AttendanceModel.count({
      where: {
        InTime: {
          [Op.gte]: selectedDate + "T00:00:00.000Z",
          [Op.lt]: selectedDate + "T23:59:59.999Z",
        }
      },
      include: [{
        model: StudentModel,
        attributes: [],
        where: studentWhere
      }]
    });

    // 3. Count approved leaves
    const onLeave = await LeaveApplicationModel.count({
      where: {
        status: 'Approved',
        startDate: { [Op.lte]: selectedDate + "T23:59:59.999Z" },
        endDate: { [Op.gte]: selectedDate + "T00:00:00.000Z" }
      },
      include: [{
        model: StudentModel,
        attributes: [],
        where: studentWhere
      }]
    });

    // 4. Calculate absent
    const absent = total - (present + onLeave);

    return res.status(200).json({ 
      present, 
      absent, 
      onLeave 
    });
  } catch (error) {
    next(error);
  }
};
export const todaysAttendance = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const today = new Date().toISOString().split("T")[0]; 

    const report = await AttendanceModel.findAll({
      where: {
        InTime: {
          [Op.gte]: today + "T00:00:00.000Z",
          [Op.lt]: today + "T23:59:59.999Z",
        },
        
      },
      attributes:['Intime']
    });
    return res.status(200).json(report);
  } catch (error) {
    next(error)
  }
}