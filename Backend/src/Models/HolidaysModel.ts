// models/Holiday.ts

import {UUIDV4, DataTypes, } from "sequelize";
import  sequelize  from "../db/connection"; // Import your Sequelize instance

 

const HolidayModel = sequelize.define (
  "Holiday",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    date: {
      type: DataTypes.DATE,
      allowNull: false,
      unique:true
    },
  },
  {
    
    tableName: "holidays", // Set the table name (optional)
  }
);

export default HolidayModel;