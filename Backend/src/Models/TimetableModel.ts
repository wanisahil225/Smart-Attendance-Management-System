import { DataTypes, UUIDV4 } from "sequelize";
import sequelize from "../db/connection";

const TimetableModel = sequelize.define("Timetable", {

  id: {
    type: DataTypes.UUID,
    defaultValue: UUIDV4,
    primaryKey: true
  },

  subjectId: {
    type: DataTypes.STRING
  },

  subject: {
    type: DataTypes.STRING
  },

  period: {
    type: DataTypes.INTEGER
  },

  course: {
    type: DataTypes.STRING
  },

  startTime: {
    type: DataTypes.TIME
  },

  endTime: {
    type: DataTypes.TIME
  },

  day: {
    type: DataTypes.STRING
  }

});

export default TimetableModel;