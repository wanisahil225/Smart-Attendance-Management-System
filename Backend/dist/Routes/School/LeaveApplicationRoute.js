"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
/* eslint-disable @typescript-eslint/no-explicit-any */
// Import required modules
const express_1 = __importDefault(require("express"));
const LeaveApplication_1 = __importDefault(require("../../Models/LeaveApplication"));
const studentModel_1 = __importDefault(require("../../Models/studentModel"));
const authenticateStudents_1 = __importDefault(require("../../MiddleWare/authenticateStudents"));
const sequelize_1 = __importStar(require("sequelize"));
const moment_1 = __importDefault(require("moment"));
const Authenticate_1 = require("../../MiddleWare/Authenticate");
const router = express_1.default.Router();
router.get("/admin/approved", Authenticate_1.authenticateAdmin, async (req, res) => {
    try {
        const { startDate, endDate, classId } = req.query;
        const where = {
            status: "approved",
            adminId: res.locals.user.id
        };
        // Date filter
        if (startDate && endDate) {
            where.startDate = {
                [sequelize_1.Op.between]: [
                    (0, moment_1.default)(new Date(startDate)).startOf('day').toDate(),
                    (0, moment_1.default)(endDate).endOf('day').toDate()
                ]
            };
        }
        // Class filter
        if (classId) {
            where['$student.class$'] = classId;
        }
        const leaveApplications = await LeaveApplication_1.default.findAll({
            where,
            include: {
                model: studentModel_1.default,
                attributes: ['id', 'studentName', 'class', 'email'],
                where: classId ? { class: classId } : {}
            },
            order: [['startDate', 'DESC']],
        });
        res.json(leaveApplications);
    }
    catch (error) {
        console.error("Error fetching approved leaves:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
// New route to get all classes
router.get("/classes", async (_req, res) => {
    try {
        const classes = await studentModel_1.default.findAll({
            attributes: [[sequelize_1.default.fn('DISTINCT', sequelize_1.default.col('class')), 'className']],
            order: [['class', 'ASC']]
        });
        const classNames = classes.map(c => c.getDataValue('className'));
        res.json(classNames);
    }
    catch (error) {
        console.error("Error fetching classes:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
router.get("/admin", Authenticate_1.authenticateAdmin, async (_req, res) => {
    try {
        const adminId = res.locals.user.id;
        const leaveApplications = await LeaveApplication_1.default.findAll({
            where: {
                status: 'Pending'
            },
            include: {
                model: studentModel_1.default,
                where: {
                    adminId: adminId
                },
                attributes: ['id', 'studentName', 'class', 'email'] // Add or modify fields as needed
            },
            order: [['createdAt', 'DESC']], // Optional: show latest first
        });
        res.json(leaveApplications);
    }
    catch (error) {
        console.error("Error fetching leave applications for admin:", error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
router.get("/", authenticateStudents_1.default, async (_req, res) => {
    try {
        const studentId = _req?.decoded.dataValues?.id;
        console.log(_req.decoded.dataValues.id);
        const leaveApplications = await LeaveApplication_1.default.findAll({
            where: {
                studentId: studentId
            },
            include: {
                model: studentModel_1.default,
            },
        });
        res.json(leaveApplications);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
// Get a leave application by ID
router.get("/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const leaveApplication = await LeaveApplication_1.default.findByPk(id);
        if (leaveApplication) {
            res.json(leaveApplication);
        }
        else {
            res.status(404).json({ error: "Leave application not found" });
        }
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
// Create a new leave application
router.post("/", authenticateStudents_1.default, async (req, res) => {
    const { startDate, endDate, reason } = req.body;
    try {
        const studentId = req?.decoded.dataValues?.id;
        const newLeaveApplication = await LeaveApplication_1.default.create({
            startDate,
            endDate,
            reason,
            studentId,
        });
        res.status(201).json(newLeaveApplication);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
// Update a leave application by ID
router.put("/:id", async (req, res) => {
    const { id } = req.params;
    const { startDate, endDate, reason } = req.body;
    try {
        const leaveApplication = await LeaveApplication_1.default.findByPk(id);
        if (leaveApplication) {
            await leaveApplication.update({
                startDate,
                endDate,
                reason,
            });
            res.json(leaveApplication);
        }
        else {
            res.status(404).json({ error: "Leave application not found" });
        }
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
// Delete a leave application by ID
router.delete("/:id", async (req, res) => {
    const { id } = req.params;
    try {
        const leaveApplication = await LeaveApplication_1.default.findByPk(id);
        if (leaveApplication) {
            await leaveApplication.destroy();
            res.status(204).send();
        }
        else {
            res.status(404).json({ error: "Leave application not found" });
        }
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
router.put("/:id/approve", async (req, res) => {
    const { id } = req.params;
    const { status } = req.body; // Assuming status is 'approved' or 'rejected'
    try {
        const leaveApplication = await LeaveApplication_1.default.findByPk(id);
        if (leaveApplication) {
            if (status === "approved" || status === "rejected") {
                // Update the status of the leave application
                await leaveApplication.update({ status });
                res.json(leaveApplication);
            }
            else {
                res
                    .status(400)
                    .json({ error: 'Invalid status. Use "approved" or "rejected".' });
            }
        }
        else {
            res.status(404).json({ error: "Leave application not found" });
        }
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ error: "Internal Server Error" });
    }
});
exports.default = router;
//# sourceMappingURL=LeaveApplicationRoute.js.map