"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const connection_1 = __importDefault(require("../db/connection")); // Import your Sequelize instance
const studentModel_1 = __importDefault(require("./studentModel"));
const LeaveApplicationModel = connection_1.default.define("LeaveApplication", {
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.UUIDV4,
        primaryKey: true,
    },
    startDate: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
    },
    endDate: {
        type: sequelize_1.DataTypes.DATE,
        allowNull: false,
    },
    reason: {
        type: sequelize_1.DataTypes.STRING,
        allowNull: false,
    },
    status: {
        type: sequelize_1.DataTypes.STRING,
        defaultValue: 'Pending'
    }
}, {
    tableName: "LeaveApplication",
});
LeaveApplicationModel.belongsTo(studentModel_1.default, { foreignKey: "studentId" });
exports.default = LeaveApplicationModel;
//# sourceMappingURL=LeaveApplication.js.map