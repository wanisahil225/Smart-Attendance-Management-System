import AttendanceModel from "../Models/AttendanceModel";
import StudentModel from "../Models/studentModel";

AttendanceModel.belongsTo(StudentModel, {
  foreignKey: "studentId",
});

StudentModel.hasMany(AttendanceModel, {
  foreignKey: "studentId",
});