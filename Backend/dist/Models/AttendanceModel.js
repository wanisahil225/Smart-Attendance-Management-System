"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const connection_1 = __importDefault(require("../db/connection"));
const AttendanceModel = connection_1.default.define("Attendance", {
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.UUIDV4,
        primaryKey: true,
    },
    studentId: {
        type: sequelize_1.DataTypes.UUID,
    },
    userLoginId: {
        type: sequelize_1.DataTypes.UUID,
    },
    timetableId: {
        type: sequelize_1.DataTypes.UUID,
    },
    subjectId: {
        type: sequelize_1.DataTypes.STRING,
    },
    period: {
        type: sequelize_1.DataTypes.INTEGER,
    },
    InTime: {
        type: sequelize_1.DataTypes.DATE,
    },
    outTime: {
        type: sequelize_1.DataTypes.DATE,
    }
}, {
    tableName: "attendances"
});
exports.default = AttendanceModel;
//# sourceMappingURL=AttendanceModel.js.map