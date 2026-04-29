"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ReportController_1 = require("../../Controller/Report/ReportController");
const express_1 = __importDefault(require("express"));
const router = express_1.default.Router();
const PasswordResetController_1 = require("../../Controller/School/PasswordResetController");
const SchoolController_1 = require("../../Controller/School/SchoolController");
const LeaveApplication_1 = __importDefault(require("../../Models/LeaveApplication"));
const UserLoginModel_1 = __importDefault(require("../../Models/UserLoginModel"));
const studentModel_1 = __importDefault(require("../../Models/studentModel"));
const Authenticate_1 = require("../../MiddleWare/Authenticate");
router.get("/todayReport", ReportController_1.todayReport);
router.get('/students/classes', ReportController_1.getClasses);
router.get("/pending", SchoolController_1.getPendingAdmins);
// Get all active admins (both active and deactivated ones that are approved)
router.get('/admin/active', async (req, res) => {
    try {
        const activeAdmins = await UserLoginModel_1.default.findAll({
            where: {
                isApproved: true,
                role: 'sub-admin'
            },
            order: [['createdAt', 'DESC']],
            attributes: {
                exclude: ['password'] // Don't send password in response
            }
        });
        res.status(200).json(activeAdmins);
    }
    catch (error) {
        console.error('Error fetching active admins:', error);
        res.status(500).json({
            error: 'Failed to fetch active admins',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Get only active (not deactivated) admins
router.get('/admin/active-only', async (req, res) => {
    try {
        const activeAdmins = await UserLoginModel_1.default.findAll({
            where: {
                isApproved: true,
                isDeactivated: false,
                role: 'sub-admin'
            },
            order: [['createdAt', 'DESC']],
            attributes: {
                exclude: ['password']
            }
        });
        res.status(200).json(activeAdmins);
    }
    catch (error) {
        console.error('Error fetching active-only admins:', error);
        res.status(500).json({
            error: 'Failed to fetch active admins',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Get only deactivated admins
router.get('/admin/deactivated', async (req, res) => {
    try {
        const deactivatedAdmins = await UserLoginModel_1.default.findAll({
            where: {
                isApproved: true,
                isDeactivated: true,
                role: 'sub-admin'
            },
            order: [['deactivatedAt', 'DESC']],
            attributes: {
                exclude: ['password']
            }
        });
        res.status(200).json(deactivatedAdmins);
    }
    catch (error) {
        console.error('Error fetching deactivated admins:', error);
        res.status(500).json({
            error: 'Failed to fetch deactivated admins',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Deactivate an admin
router.put('/admin/:id/deactivate', async (req, res) => {
    try {
        const { id } = req.params;
        // Check if admin exists and is approved
        const admin = await UserLoginModel_1.default.findOne({
            where: {
                id,
                isApproved: true,
                role: 'sub-admin'
            }
        });
        if (!admin) {
            return res.status(404).json({
                error: 'Admin not found or not approved'
            });
        }
        // Check if admin is already deactivated
        if (admin.isDeactivated) {
            return res.status(400).json({
                error: 'Admin is already deactivated'
            });
        }
        // Deactivate the admin
        await admin.update({
            isDeactivated: true,
            deactivatedAt: new Date()
        });
        res.status(200).json({
            message: 'Admin deactivated successfully',
            admin: {
                id: admin.id,
                fullName: admin.fullName,
                username: admin.username,
                isDeactivated: true,
                deactivatedAt: admin.deactivatedAt
            }
        });
    }
    catch (error) {
        console.error('Error deactivating admin:', error);
        res.status(500).json({
            error: 'Failed to deactivate admin',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Reactivate an admin
router.put('/admin/:id/reactivate', async (req, res) => {
    try {
        const { id } = req.params;
        // Check if admin exists and is approved
        const admin = await UserLoginModel_1.default.findOne({
            where: {
                id,
                isApproved: true,
                role: 'sub-admin'
            }
        });
        if (!admin) {
            return res.status(404).json({
                error: 'Admin not found or not approved'
            });
        }
        // Check if admin is actually deactivated
        if (!admin.isDeactivated) {
            return res.status(400).json({
                error: 'Admin is not deactivated'
            });
        }
        // Reactivate the admin
        await admin.update({
            isDeactivated: false,
            deactivatedAt: null
        });
        res.status(200).json({
            message: 'Admin reactivated successfully',
            admin: {
                id: admin.id,
                fullName: admin.fullName,
                username: admin.username,
                isDeactivated: false,
                deactivatedAt: null
            }
        });
    }
    catch (error) {
        console.error('Error reactivating admin:', error);
        res.status(500).json({
            error: 'Failed to reactivate admin',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
// Get admin statistics
router.get('/stats', async (req, res) => {
    try {
        const stats = await Promise.all([
            UserLoginModel_1.default.count({
                where: {
                    role: 'admin',
                    isApproved: true,
                    isDeactivated: false
                }
            }),
            UserLoginModel_1.default.count({
                where: {
                    role: 'admin',
                    isApproved: true,
                    isDeactivated: true
                }
            }),
            UserLoginModel_1.default.count({
                where: {
                    role: 'admin',
                    isApproved: false
                }
            })
        ]);
        res.status(200).json({
            activeAdmins: stats[0],
            deactivatedAdmins: stats[1],
            pendingApprovals: stats[2],
            totalApprovedAdmins: stats[0] + stats[1]
        });
    }
    catch (error) {
        console.error('Error fetching admin statistics:', error);
        res.status(500).json({
            error: 'Failed to fetch admin statistics',
            message: error instanceof Error ? error.message : 'Unknown error'
        });
    }
});
router.get('/pendingcounts', Authenticate_1.authenticateAdmin, async (req, res) => {
    try {
        const adminId = res.locals.user.id;
        const pendingLeaves = await LeaveApplication_1.default.count({
            where: { status: 'Pending' },
            include: [
                {
                    model: studentModel_1.default,
                    where: {
                        adminId: adminId
                    },
                    required: true // This ensures INNER JOIN behavior
                }
            ]
        });
        let pendingAdminRequests = 0;
        if (res.locals.user.role === 'admin')
            pendingAdminRequests = await UserLoginModel_1.default.count({
                where: { isApproved: false }
            });
        res.json({ pendingLeaves, pendingAdminRequests });
    }
    catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});
router.put("/:id/approve", SchoolController_1.approveAdmin);
router.delete("/:id/reject", SchoolController_1.rejectAdmin);
// Password reset routes
router.post('/forgot-password', PasswordResetController_1.sendPasswordResetOtp);
router.post("/signup", SchoolController_1.signupController);
router.post('/verify-otp', PasswordResetController_1.verifyPasswordResetOtp);
router.post('/reset-password', PasswordResetController_1.resetPassword);
router.post('/resend-otp', PasswordResetController_1.resendPasswordResetOtp);
router.get("/dayTimelyAttendance", ReportController_1.todaysAttendance);
exports.default = router;
//# sourceMappingURL=ReportRoute.js.map