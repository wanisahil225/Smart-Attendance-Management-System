"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const sequelize_1 = require("sequelize");
const connection_1 = __importDefault(require("../db/connection"));
const TimetableModel = connection_1.default.define("Timetable", {
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.UUIDV4,
        primaryKey: true
    },
    subjectId: {
        type: sequelize_1.DataTypes.STRING
    },
    subject: {
        type: sequelize_1.DataTypes.STRING
    },
    period: {
        type: sequelize_1.DataTypes.INTEGER
    },
    course: {
        type: sequelize_1.DataTypes.STRING
    },
    startTime: {
        type: sequelize_1.DataTypes.TIME
    },
    endTime: {
        type: sequelize_1.DataTypes.TIME
    },
    day: {
        type: sequelize_1.DataTypes.STRING
    }
});
exports.default = TimetableModel;
//# sourceMappingURL=TimetableModel.js.map