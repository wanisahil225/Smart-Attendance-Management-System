"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAllHolidays = exports.putHoliday = exports.deleteHoliday = exports.postHoliday = void 0;
const HolidaysModel_1 = __importDefault(require("../../Models/HolidaysModel"));
const postHoliday = async (req, res, next) => {
    try {
        const response = await HolidaysModel_1.default.create({ ...req.body });
        return res.status(201).json({ message: 'Holiday Added Successfully!!!', response });
    }
    catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            // Handle unique constraint violation, e.g., notify the user
            return res.status(200).json({ message: "Holiday Date must be unique." });
        }
        else {
            // Handle other errors
            console.error("An error occurred:", error.message);
            next(error);
        }
    }
};
exports.postHoliday = postHoliday;
const deleteHoliday = async (req, res, next) => {
    const { id } = req.params;
    try {
        const rowsDeleted = await HolidaysModel_1.default.destroy({
            where: { id },
        });
        if (rowsDeleted > 0) {
            return res
                .status(200)
                .json({ message: "Holiday Deleted Successfully!!!" });
        }
        else {
            return res.status(404).json({ error: "Holiday not found" });
        }
    }
    catch (error) {
        return next(error);
    }
};
exports.deleteHoliday = deleteHoliday;
const putHoliday = async (req, res, next) => {
    const { id } = req.params;
    try {
        const [rowsUpdated, updatedHolidays] = await HolidaysModel_1.default.update(req.body, {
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
        }
        else {
            return res.status(404).json({ error: "Holiday not found" });
        }
    }
    catch (error) {
        return next(error);
    }
};
exports.putHoliday = putHoliday;
const getAllHolidays = async (req, res, next) => {
    try {
        const holidays = await HolidaysModel_1.default.findAll();
        return res.status(200).json({ data: holidays });
    }
    catch (error) {
        return next(error);
    }
};
exports.getAllHolidays = getAllHolidays;
//# sourceMappingURL=HolidayController.js.map