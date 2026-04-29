import { UUIDV4, DataTypes } from "sequelize";
import sequelize from "../db/connection";

const AttendanceModel = sequelize.define(
  "Attendance",
  {

    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true
    },

    studentId: {
      type: DataTypes.UUID
    },

    userLoginId: {
      type: DataTypes.UUID
    },

    timetableId: {
      type: DataTypes.UUID
    },

    subjectId: {
      type: DataTypes.STRING
    },

    period: {
      type: DataTypes.INTEGER
    },

    InTime: {
      type: DataTypes.DATE
    },

    outTime: {
      type: DataTypes.DATE
    }

  },
  {
    tableName: "attendances"
  }
);

export default AttendanceModel;