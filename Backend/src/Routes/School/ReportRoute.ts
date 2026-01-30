import { getClasses, todayReport,todaysAttendance } from '../../Controller/Report/ReportController';
import express from 'express';
const router = express.Router();
import { resendPasswordResetOtp, resetPassword, sendPasswordResetOtp, verifyPasswordResetOtp } from '../../Controller/School/PasswordResetController';
import { approveAdmin, getPendingAdmins, rejectAdmin, signupController } from '../../Controller/School/SchoolController';
import LeaveApplicationModel from '../../Models/LeaveApplication';
import UserModel from '../../Models/UserLoginModel';
import StudentModel from '../../Models/studentModel';
import { authenticateAdmin } from '../../MiddleWare/Authenticate';

router.get("/todayReport", todayReport);
router.get('/students/classes', getClasses);
router.get("/pending", getPendingAdmins);
// Get all active admins (both active and deactivated ones that are approved)
router.get('/admin/active', async (req:Request, res: any) => {
  try {
    const activeAdmins = await UserModel.findAll({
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
  } catch (error) {
    console.error('Error fetching active admins:', error);
    res.status(500).json({ 
      error: 'Failed to fetch active admins',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get only active (not deactivated) admins
router.get('/admin/active-only', async (req: any, res: any) => {
  try {
    const activeAdmins = await UserModel.findAll({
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
  } catch (error) {
    console.error('Error fetching active-only admins:', error);
    res.status(500).json({ 
      error: 'Failed to fetch active admins',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get only deactivated admins
router.get('/admin/deactivated', async (req: any, res: any) => {
  try {
    const deactivatedAdmins = await UserModel.findAll({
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
  } catch (error) {
    console.error('Error fetching deactivated admins:', error);
    res.status(500).json({ 
      error: 'Failed to fetch deactivated admins',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Deactivate an admin
router.put('/admin/:id/deactivate', async (req: any, res: any) => {
  try {
    const { id } = req.params;

    // Check if admin exists and is approved
    const admin = await UserModel.findOne({
      where: {
        id,
        isApproved: true,
        role: 'sub-admin'
      }
    }) as any;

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
  } catch (error) {
    console.error('Error deactivating admin:', error);
    res.status(500).json({ 
      error: 'Failed to deactivate admin',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Reactivate an admin
router.put('/admin/:id/reactivate', async (req: any, res: any) => {
  try {
    const { id } = req.params;

    // Check if admin exists and is approved
    const admin = await UserModel.findOne({
      where: {
        id,
        isApproved: true,
        role: 'sub-admin'
      }
    }) as any;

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
  } catch (error) {
    console.error('Error reactivating admin:', error);
    res.status(500).json({ 
      error: 'Failed to reactivate admin',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Get admin statistics
router.get('/stats', async (req: any, res: any) => {
  try {
    const stats = await Promise.all([
      UserModel.count({
        where: {
          role: 'admin',
          isApproved: true,
          isDeactivated: false
        }
      }),
      UserModel.count({
        where: {
          role: 'admin',
          isApproved: true,
          isDeactivated: true
        }
      }),
      UserModel.count({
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
  } catch (error) {
    console.error('Error fetching admin statistics:', error);
    res.status(500).json({ 
      error: 'Failed to fetch admin statistics',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});
router.get('/pendingcounts', authenticateAdmin,async (req:any, res:any) => {
  try {
     const adminId = res.locals.user.id;

   const pendingLeaves = await LeaveApplicationModel.count({
  where: { status: 'Pending' },
  include: [
    {
      model: StudentModel,
      where: {
        adminId: adminId
      },
      required: true // This ensures INNER JOIN behavior
    }
  ]
});


    let pendingAdminRequests =0;
    if(res.locals.user.role === 'admin')
        pendingAdminRequests = await UserModel.count({
      where: { isApproved: false }
    });
    

    res.json({ pendingLeaves, pendingAdminRequests });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
})
router.put("/:id/approve", approveAdmin);
router.delete("/:id/reject", rejectAdmin);
// Password reset routes
router.post('/forgot-password', sendPasswordResetOtp);
router.post("/signup", signupController);
router.post('/verify-otp', verifyPasswordResetOtp);
router.post('/reset-password', resetPassword);
router.post('/resend-otp', resendPasswordResetOtp);
router.get("/dayTimelyAttendance", todaysAttendance);
export default router;