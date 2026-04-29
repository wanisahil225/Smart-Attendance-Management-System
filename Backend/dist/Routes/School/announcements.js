"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const authenticateStudents_1 = __importDefault(require("../../MiddleWare/authenticateStudents"));
const Authenticate_1 = require("../../MiddleWare/Authenticate");
const Announcement_1 = __importDefault(require("../../Models/Announcement"));
// routes/announcements.js
const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
// Create announcement
router.post('/', Authenticate_1.authenticateAdmin, async (req, res) => {
    try {
        const announcement = await Announcement_1.default.create({ ...req.body, adminId: res.locals.user.id });
        res.status(201).json(announcement);
    }
    catch (error) {
        console.log(error);
        res.status(400).json({ error: error.message });
    }
});
// Get all announcements
router.get('/', async (req, res) => {
    try {
        const announcements = await Announcement_1.default.findAll({
            order: [['startDate', 'DESC']]
        });
        res.json(announcements);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Get announcements with pagination
router.get('/paginated', authenticateStudents_1.default, async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 5;
        const offset = (page - 1) * limit;
        const now = new Date();
        const { count, rows } = await Announcement_1.default.findAndCountAll({
            where: {
                isActive: true,
                adminId: req.decoded.dataValues.adminId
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
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Get single announcement
router.get('/:id', async (req, res) => {
    try {
        const announcement = await Announcement_1.default.findByPk(req.params.id);
        if (!announcement) {
            return res.status(404).json({ error: 'Announcement not found' });
        }
        res.json(announcement);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// routes/announcements.js
// Update announcement
router.put('/:id', Authenticate_1.authenticateAdmin, async (req, res) => {
    try {
        const announcement = await Announcement_1.default.findByPk(req.params.id);
        if (!announcement) {
            return res.status(404).json({ error: 'Announcement not found' });
        }
        await announcement.update({ ...req.body, adminId: res.locals.user.id });
        res.json(announcement);
    }
    catch (error) {
        res.status(400).json({ error: error.message });
    }
});
// Delete announcement
router.delete('/:id', Authenticate_1.authenticateAdmin, async (req, res) => {
    try {
        const announcement = await Announcement_1.default.findByPk(req.params.id);
        if (!announcement) {
            return res.status(404).json({ error: 'Announcement not found' });
        }
        await announcement.destroy();
        res.status(204).end();
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Get active announcements
router.get('/active', async (req, res) => {
    try {
        const now = new Date();
        const announcements = await Announcement_1.default.findAll({
            where: {
                isActive: true,
                startDate: { [Op.lte]: now },
                endDate: { [Op.gte]: now }
            },
            order: [['priority', 'DESC'], ['startDate', 'DESC']]
        });
        res.json(announcements);
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=announcements.js.map