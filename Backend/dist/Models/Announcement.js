"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// models/Announcement.js
const sequelize_1 = require("sequelize");
const connection_1 = __importDefault(require("../db/connection"));
const Announcement = connection_1.default.define('Announcement', {
    id: {
        type: sequelize_1.DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    title: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false
    },
    content: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false
    },
    category: {
        type: sequelize_1.DataTypes.STRING,
        defaultValue: 'General'
    },
    priority: {
        type: sequelize_1.DataTypes.ENUM('low', 'medium', 'high'),
        defaultValue: 'medium'
    },
    startDate: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false
    },
    endDate: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false
    },
    isActive: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: true
    },
    adminId: {
        type: sequelize_1.DataTypes.UUID,
        references: {
            model: 'userLogins', // must match the tableName in UserLogin
            key: 'id'
        }
    }
}, {
    tableName: 'announcements',
    timestamps: true
});
exports.default = Announcement;
//# sourceMappingURL=Announcement.js.map