import HolidayModel from "../../Models/HolidaysModel";
import { NextFunction, Request, Response } from "express";

export const postHoliday = async (req: Request, res: Response, next: NextFunction) => {
  try {
     
    const response = await HolidayModel.create({...req.body});
    return res.status(201).json({message:'Holiday Added Successfully!!!',response})
  } catch (error) {
    if (error.name === "SequelizeUniqueConstraintError") {
      // Handle unique constraint violation, e.g., notify the user
      return res.status(200).json({message:"Holiday Date must be unique."});
    } else {
      // Handle other errors
      console.error("An error occurred:", error.message);
      next(error)
    }
  }
}
export const deleteHoliday = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;
 
  try {
    const rowsDeleted = await HolidayModel.destroy({
      where: { id },
    });

    if (rowsDeleted > 0) {
      return res
        .status(200)
        .json({ message: "Holiday Deleted Successfully!!!" });
    } else {
      return res.status(404).json({ error: "Holiday not found" });
    }
  } catch (error) {
    return next(error);
  }
};

export const putHoliday = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { id } = req.params;

  try {
    const [rowsUpdated, updatedHolidays] = await HolidayModel.update(req.body, {
      where: { id },
      returning: true,
    });

    if (rowsUpdated > 0) {
      return res
        .status(200)
        .json({
          message: "Holiday Updated Successfully!!!",
          data: updatedHolidays[0],
        });
    } else {
      return res.status(404).json({ error: "Holiday not found" });
    }
  } catch (error) {
    return next(error);
  }
};

export const getAllHolidays = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const holidays = await HolidayModel.findAll();
    return res.status(200).json({ data: holidays });
  } catch (error) {
    return next(error);
  }
};