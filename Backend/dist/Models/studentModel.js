"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const connection_1 = __importDefault(require("../db/connection"));
const sequelize_1 = require("sequelize");
const StudentModel = connection_1.default.define("student", {
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.UUIDV4,
        primaryKey: true,
    },
    aadhaarNumber: {
        type: sequelize_1.DataTypes.STRING(12),
        allowNull: false,
        unique: true,
    },
    studentName: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    parentage: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    class: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    phone: {
        type: sequelize_1.DataTypes.STRING(10),
        allowNull: false,
    },
    email: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
        // unique: true,
        // validate: {
        //   isEmail: true,
        // },
    },
    address: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    isoTemplate: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    profileImage: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: true,
    },
    adminId: {
        type: sequelize_1.DataTypes.UUID,
        references: {
            model: 'userLogins', // must match the tableName in UserLogin
            key: 'id'
        }
    }
});
exports.default = StudentModel;
//# sourceMappingURL=studentModel.js.map