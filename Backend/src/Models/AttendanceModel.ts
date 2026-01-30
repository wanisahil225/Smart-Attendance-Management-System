// models/Holiday.ts

import { UUIDV4, DataTypes } from "sequelize";
import sequelize from "../db/connection"; // Import your Sequelize instance

const AttendanceModel = sequelize.define(
  "Attendance",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
    },
    InTime: {
      type: DataTypes.DATE,
     
    },
    outTime: {
      type: DataTypes.DATE,
      
    }
  } 
);

export default AttendanceModel;
