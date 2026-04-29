import { Request, Response, NextFunction } from "express";
import TimetableModel from "../Models/TimetableModel";

// Create a timetable entry
export const createTimetable = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { subject, subjectId, period, day, startTime, endTime, course } = req.body;

    if (!subject || !period || !day || !startTime || !endTime) {
      return res.status(400).json({
        message: "subject, period, day, startTime, and endTime are required"
      });
    }

    const timetable = await TimetableModel.create({
      subject,
      subjectId: subjectId || subject.toLowerCase().replace(/\s+/g, '_'),
      period,
      day,
      startTime,
      endTime,
      course: course || null
    });

    return res.status(201).json({
      message: "Timetable entry created",
      timetable
    });
  } catch (error) {
    next(error);
  }
};

// Get timetable for a specific day
export const getTimetableByDay = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { day } = req.params;
    const timetable = await TimetableModel.findAll({
      where: { day },
      order: [["period", "ASC"]]
    });

    return res.status(200).json({
      message: "Timetable found",
      timetable
    });
  } catch (error) {
    next(error);
  }
};

// Get all timetable entries
export const getAllTimetables = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const timetable = await TimetableModel.findAll({
      order: [["day", "ASC"], ["period", "ASC"]]
    });

    return res.status(200).json({
      message: "All timetables found",
      timetable
    });
  } catch (error) {
    next(error);
  }
};

// Update a timetable entry
export const updateTimetable = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const entry = await TimetableModel.findByPk(id);

    if (!entry) {
      return res.status(404).json({ message: "Timetable entry not found" });
    }

    entry.set(req.body);
    await entry.save();

    return res.status(200).json({
      message: "Timetable entry updated",
      timetable: entry
    });
  } catch (error) {
    next(error);
  }
};

// Delete a timetable entry
export const deleteTimetable = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const entry = await TimetableModel.findByPk(id);

    if (!entry) {
      return res.status(404).json({ message: "Timetable entry not found" });
    }

    await entry.destroy();
    return res.status(200).json({ message: "Timetable entry deleted" });
  } catch (error) {
    next(error);
  }
};

// Seed default timetable (6 periods per day, 1 hour each, 9AM-3PM)
export const seedDefaultTimetable = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const defaultSubjects = [
      { subject: "Data Science", period: 1, startTime: "09:00:00", endTime: "10:00:00" },
      { subject: "Machine Learning", period: 2, startTime: "10:00:00", endTime: "11:00:00" },
      { subject: "Project Work", period: 3, startTime: "11:00:00", endTime: "12:00:00" },
      { subject: "Lunch Break", period: 4, startTime: "12:00:00", endTime: "13:00:00" },
      { subject: "Mobile Application Development", period: 5, startTime: "13:00:00", endTime: "14:00:00" },
      { subject: "AR/VR", period: 6, startTime: "14:00:00", endTime: "15:00:00" },
    ];

    // Check if timetable already has entries
    const existingCount = await TimetableModel.count();
    if (existingCount > 0) {
      return res.status(400).json({
        message: `Timetable already has ${existingCount} entries. Delete existing entries first if you want to reseed.`
      });
    }

    const entries: any[] = [];
    for (const day of days) {
      for (const subj of defaultSubjects) {
        entries.push({
          subject: subj.subject,
          subjectId: subj.subject.toLowerCase().replace(/\s+/g, '_'),
          period: subj.period,
          day,
          startTime: subj.startTime,
          endTime: subj.endTime,
          course: null
        });
      }
    }

    await TimetableModel.bulkCreate(entries);

    return res.status(201).json({
      message: `Seeded ${entries.length} timetable entries (${days.length} days × ${defaultSubjects.length} periods)`,
      count: entries.length
    });
  } catch (error) {
    next(error);
  }
};
