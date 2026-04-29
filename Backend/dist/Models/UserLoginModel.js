"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const connection_1 = __importDefault(require("../db/connection"));
const sequelize_1 = require("sequelize");
const UserModel = connection_1.default.define("userLogins", {
    id: {
        type: sequelize_1.DataTypes.UUID, // ✅ Correct data type
        defaultValue: sequelize_1.DataTypes.UUIDV4, // ✅ Generates UUID v4
        primaryKey: true,
    },
    username: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    role: {
        type: sequelize_1.DataTypes.STRING,
        defaultValue: 'admin'
    },
    password: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    fullName: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    isApproved: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
    },
    // ✅ New fields
    isDeactivated: {
        type: sequelize_1.DataTypes.BOOLEAN,
        defaultValue: false,
    },
    deactivatedAt: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: true,
    },
    subject: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: true,
    },
}, {
    timestamps: true,
    tableName: "userLogins",
});
exports.default = UserModel;
//# sourceMappingURL=UserLoginModel.js.map