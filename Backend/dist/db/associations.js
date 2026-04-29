"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const AttendanceModel_1 = __importDefault(require("../Models/AttendanceModel"));
const studentModel_1 = __importDefault(require("../Models/studentModel"));
AttendanceModel_1.default.belongsTo(studentModel_1.default, {
    foreignKey: "studentId",
});
studentModel_1.default.hasMany(AttendanceModel_1.default, {
    foreignKey: "studentId",
});
//# sourceMappingURL=associations.js.map