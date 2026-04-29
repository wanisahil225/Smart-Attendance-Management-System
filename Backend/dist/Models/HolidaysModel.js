"use strict";
// models/Holiday.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const connection_1 = __importDefault(require("../db/connection")); // Import your Sequelize instance
const HolidayModel = connection_1.default.define("Holiday", {
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    date: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
        unique: true
    },
}, {
    tableName: "holidays", // Set the table name (optional)
});
exports.default = HolidayModel;
//# sourceMappingURL=HolidaysModel.js.map