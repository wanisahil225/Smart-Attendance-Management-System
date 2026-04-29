import validateStudentToken from "../../MiddleWare/authenticateStudents";
import { authenticateAdmin } from "../../MiddleWare/Authenticate";
import Announcement from "../../Models/Announcement";
import UserModel from "../../Models/UserLoginModel";

// routes/announcements.js
const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');

// Create announcement
router.post('/', authenticateAdmin, async (req: any, res: any) => {
  try {
    const announcement = await Announcement.create({ ...req.body, adminId: res.locals.user.id });
    res.status(201).json(announcement);
  } catch (error) {
    console.log(error)
    res.status(400).json({ error: error.message });
  }
});

// Get all announcements
router.get('/', async (req: any, res: any) => {
  try {
    const announcements = await Announcement.findAll({
      order: [['startDate', 'DESC']]
    });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Get announcements with pagination
router.get('/paginated', validateStudentToken, async (req: any, res: any) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    const now = new Date();

    const adminUsers = await UserModel.findAll({
      where: { role: 'admin' },
      attributes: ['id'],
      raw: true
    });
    const permittedAdminIds = adminUsers.map((u: any) => u.id);
    
    if (req.decoded.adminId && !permittedAdminIds.includes(req.decoded.adminId)) {
      permittedAdminIds.push(req.decoded.adminId);
    }

    const { count, rows } = await Announcement.findAndCountAll({
      where: {
        isActive: true,
        adminId: { [Op.in]: permittedAdminIds }
      },
      order: [['priority', 'DESC'], ['startDate', 'DESC']],
      limit,
      offset
    });

    const totalPages = Math.ceil(count / limit);

    res.json({
      announcements: rows,
      currentPage: page,
      totalPages,
      totalAnnouncements: count
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// Get single announcement
router.get('/:id', async (req: any, res: any) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);
    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }
    res.json(announcement);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
// routes/announcements.js


// Update announcement
router.put('/:id', authenticateAdmin, async (req: any, res: any) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);
    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }
    await announcement.update({ ...req.body, adminId: res.locals.user.id });
    res.json(announcement);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete announcement
router.delete('/:id', authenticateAdmin, async (req: any, res: any) => {
  try {
    const announcement = await Announcement.findByPk(req.params.id);

    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }
    await announcement.destroy();
    res.status(204).end();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get active announcements
router.get('/active', async (req: any, res: any) => {
  try {
    const now = new Date();
    const announcements = await Announcement.findAll({
      where: {
        isActive: true,
        startDate: { [Op.lte]: now },
        endDate: { [Op.gte]: now }
      },
      order: [['priority', 'DESC'], ['startDate', 'DESC']]
    });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;