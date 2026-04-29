"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.todaysAttendance = exports.todayReport = exports.getClasses = void 0;
const LeaveApplication_1 = __importDefault(require("../../Models/LeaveApplication"));
const AttendanceModel_1 = __importDefault(require("../../Models/AttendanceModel"));
const studentModel_1 = __importDefault(require("../../Models/studentModel"));
const sequelize_1 = require("sequelize");
const sequelize_2 = __importDefault(require("sequelize"));
// Add this to your student controller
const getClasses = async (req, res) => {
    try {
        const classes = await studentModel_1.default.findAll({
            attributes: [[sequelize_2.default.fn('DISTINCT', sequelize_2.default.col('class')), 'class']],
            order: [['class', 'ASC']]
        });
        res.json(classes.map((c) => c.class));
    }
    catch (error) {
        res.status(500).json({ message: 'Error fetching classes' });
    }
};
exports.getClasses = getClasses;
const todayReport = async (req, res, next) => {
    try {
        const selectedDate = req.query.date
            ? new Date(req.query.date).toISOString().split('T')[0]
            : new Date().toISOString().split('T')[0];
        const classFilter = req.query.class ? req.query.class : null;
        // Base student filter
        const studentWhere = {};
        if (classFilter)
            studentWhere.class = classFilter;
        // 1. Get total students
        const total = await studentModel_1.default.count({ where: studentWhere });
        // 2. Count present students
        const present = await AttendanceModel_1.default.count({
            where: {
                InTime: {
                    [sequelize_1.Op.gte]: selectedDate + "T00:00:00.000Z",
                    [sequelize_1.Op.lt]: selectedDate + "T23:59:59.999Z",
                }
            },
            include: [{
                    model: studentModel_1.default,
                    attributes: [],
                    where: studentWhere
                }]
        });
        // 3. Count approved leaves
        const onLeave = await LeaveApplication_1.default.count({
            where: {
                status: 'Approved',
                startDate: { [sequelize_1.Op.lte]: selectedDate + "T23:59:59.999Z" },
                endDate: { [sequelize_1.Op.gte]: selectedDate + "T00:00:00.000Z" }
            },
            include: [{
                    model: studentModel_1.default,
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
    }
    catch (error) {
        next(error);
    }
};
exports.todayReport = todayReport;
const todaysAttendance = async (req, res, next) => {
    try {
        const today = new Date().toISOString().split("T")[0];
        const report = await AttendanceModel_1.default.findAll({
            where: {
                InTime: {
                    [sequelize_1.Op.gte]: today + "T00:00:00.000Z",
                    [sequelize_1.Op.lt]: today + "T23:59:59.999Z",
                },
            },
            attributes: ['Intime']
        });
        return res.status(200).json(report);
    }
    catch (error) {
        next(error);
    }
};
exports.todaysAttendance = todaysAttendance;
//# sourceMappingURL=ReportController.js.map