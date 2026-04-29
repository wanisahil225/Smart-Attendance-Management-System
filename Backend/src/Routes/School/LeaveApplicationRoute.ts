/* eslint-disable @typescript-eslint/no-explicit-any */
// Import required modules
import express, { Request, Response } from "express";
import LeaveApplicationModel from "../../Models/LeaveApplication"
import StudentModel from "../../Models/studentModel";
import validateStudentToken from "../../MiddleWare/authenticateStudents";
import sequelize, { Op } from "sequelize";
import moment from "moment";
import { authenticateAdmin } from "../../MiddleWare/Authenticate";
const router = express.Router();

router.get("/admin/approved", authenticateAdmin, async (req: Request, res: Response) => {
  try {
    const { startDate, endDate, classId } = req.query;

    const where: any = {
      status: "approved"
    };

    // Date filter
    if (startDate && endDate) {
      where.startDate = {
        [Op.between]: [
          moment(new Date(startDate as any)).startOf('day').toDate(),
          moment(endDate as any).endOf('day').toDate()
        ]
      };
    }

    const { user } = res.locals;
    const isSubAdmin = user && user.getDataValue('role') === 'sub-admin';
    const adminId = isSubAdmin ? user.getDataValue('id') : undefined;

    const studentWhere = classId ? 
      (isSubAdmin ? { class: classId, adminId } : { class: classId }) :
      (isSubAdmin ? { adminId } : undefined);

    let leaveApplications = await LeaveApplicationModel.findAll({
      where,
      include: {
        model: StudentModel,
        as: 'student',
        attributes: ['id', 'studentName', 'parentage', 'class', 'email', 'adminId'], // Added adminId
        where: studentWhere,
        required: true
      },
      order: [['startDate', 'DESC']],
    });

    // In-memory strictly filter safeguards
    if (isSubAdmin) {
      leaveApplications = leaveApplications.filter((leave: any) => 
        leave.student && leave.student.adminId === adminId
      );
    }

    res.json(leaveApplications);
  } catch (error) {
    console.error("Error fetching approved leaves:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// New route to get all classes
router.get("/classes", async (_req: Request, res: Response) => {
  try {
    const classes = await StudentModel.findAll({
      attributes: [[sequelize.fn('DISTINCT', sequelize.col('class')), 'className']],
      order: [['class', 'ASC']]
    });

    const classNames = classes.map(c => c.getDataValue('className'));
    res.json(classNames);
  } catch (error) {
    // 'class' column may not exist in the Students table — return empty array
    console.error("Error fetching classes:", error);
    res.json([]);
  }
});
router.get("/admin", authenticateAdmin, async (_req: Request, res: Response) => {
  try {
    const { user } = res.locals;
    const isSubAdmin = user && user.getDataValue('role') === 'sub-admin';
    
    let leaveApplications = await LeaveApplicationModel.findAll({
      where: {
        status: 'Pending'
      },
      include: {
        model: StudentModel,
        as: 'student',
        attributes: ['id', 'studentName', 'parentage', 'class', 'email', 'adminId'], // Added adminId
        where: isSubAdmin ? { adminId: user.getDataValue('id') } : undefined,
        required: true
      },
      order: [['createdAt', 'DESC']],
    });

    // In-memory strictly filter safeguards
    if (isSubAdmin) {
      const myId = user.getDataValue('id');
      leaveApplications = leaveApplications.filter((leave: any) => 
        leave.student && leave.student.adminId === myId
      );
    }

    res.json(leaveApplications);
  } catch (error) {
    console.error("Error fetching leave applications for admin:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
router.get("/", validateStudentToken, async (_req: Request, res: Response) => {
  try {
    const studentId = (_req as any)?.decoded?.id;
    console.log((_req as any).decoded.id)
    const leaveApplications = await LeaveApplicationModel.findAll({
      where: {
        studentId: studentId
      },
      include: {
        model: StudentModel,
        as: 'student',
      },
    });
    res.json(leaveApplications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
// Get a leave application by ID
router.get("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const leaveApplication = await LeaveApplicationModel.findByPk(id);
    if (leaveApplication) {
      res.json(leaveApplication);
    } else {
      res.status(404).json({ error: "Leave application not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Create a new leave application
router.post("/", validateStudentToken, async (req: Request, res: Response) => {
  const { startDate, endDate, reason } = req.body;
  try {
    const studentId = (req as any)?.decoded?.id;
    const newLeaveApplication = await LeaveApplicationModel.create({
      startDate,
      endDate,
      reason,
      studentId,
    });
    res.status(201).json(newLeaveApplication);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Update a leave application by ID
router.put("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const { startDate, endDate, reason } = req.body;
  try {
    const leaveApplication = await LeaveApplicationModel.findByPk(id);
    if (leaveApplication) {
      await leaveApplication.update({
        startDate,
        endDate,
        reason,
      });
      res.json(leaveApplication);
    } else {
      res.status(404).json({ error: "Leave application not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

// Delete a leave application by ID
router.delete("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const leaveApplication = await LeaveApplicationModel.findByPk(id);
    if (leaveApplication) {
      await leaveApplication.destroy();
      res.status(204).send();
    } else {
      res.status(404).json({ error: "Leave application not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});
router.put("/:id/approve", async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body; // Assuming status is 'approved' or 'rejected'

  try {
    const leaveApplication = await LeaveApplicationModel.findByPk(id);

    if (leaveApplication) {
      if (status === "approved" || status === "rejected") {
        // Update the status of the leave application
        await leaveApplication.update({ status });
        res.json(leaveApplication);
      } else {
        res
          .status(400)
          .json({ error: 'Invalid status. Use "approved" or "rejected".' });
      }
    } else {
      res.status(404).json({ error: "Leave application not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;
