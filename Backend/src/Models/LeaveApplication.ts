

import {UUIDV4, DataTypes, } from "sequelize";
import  sequelize  from "../db/connection"; // Import your Sequelize instance
import StudentModel from "./studentModel";

const LeaveApplicationModel = sequelize.define(
  "LeaveApplication",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
    },
    startDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    endDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    reason: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING,
      defaultValue:'Pending'
    }
  },
  {
    tableName: "LeaveApplication",  
  }
);
LeaveApplicationModel.belongsTo(StudentModel, { foreignKey: "studentId", as: "student" });
export default LeaveApplicationModel;