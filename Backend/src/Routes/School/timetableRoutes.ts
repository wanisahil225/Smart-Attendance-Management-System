import express from "express";
import {
  createTimetable,
  getTimetableByDay,
  getAllTimetables,
  updateTimetable,
  deleteTimetable,
  seedDefaultTimetable
} from "../../Controller/TimetableController";
import { authenticateAdmin, requireSuperAdmin } from "../../MiddleWare/Authenticate";

const timetableRouter = express.Router();

// View routes — any authenticated admin can view
timetableRouter.get("/", authenticateAdmin, getAllTimetables);
timetableRouter.get("/day/:day", authenticateAdmin, getTimetableByDay);

// Write routes — only Super Admin (HOD) can modify
timetableRouter.post("/", requireSuperAdmin, createTimetable);
timetableRouter.post("/seed", requireSuperAdmin, seedDefaultTimetable);
timetableRouter.put("/:id", requireSuperAdmin, updateTimetable);
timetableRouter.delete("/:id", requireSuperAdmin, deleteTimetable);

export default timetableRouter;
