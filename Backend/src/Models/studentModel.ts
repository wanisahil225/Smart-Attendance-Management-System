import { DataTypes, UUIDV4 } from "sequelize";
import sequelize from "../db/connection";

const StudentModel = sequelize.define("Student", {

  id: {
    type: DataTypes.UUID,
    defaultValue: UUIDV4,
    primaryKey: true
  },

  studentName: {
    type: DataTypes.STRING
  },

  name: {
    type: DataTypes.STRING
  },

  aadhaarNumber: {
    type: DataTypes.STRING,
    unique: true
  },

  parentage: {
    type: DataTypes.STRING
  },

  class: {
    type: DataTypes.STRING
  },

  semester: {
    type: DataTypes.INTEGER
  },

  gender: {
    type: DataTypes.STRING
  },

  phone: {
    type: DataTypes.STRING,
    unique: true
  },

  email: {
    type: DataTypes.STRING,
    unique: true
  },

  address: {
    type: DataTypes.STRING
  },

  guardianFirstName: {
    type: DataTypes.STRING
  },

  guardianLastName: {
    type: DataTypes.STRING
  },

  guardianPhone: {
    type: DataTypes.STRING
  },

  guardianEmail: {
    type: DataTypes.STRING
  },

  guardianAddress: {
    type: DataTypes.STRING
  },

  isoTemplate: {
    type: DataTypes.TEXT
  },

  profileImage: {
    type: DataTypes.TEXT
  },

  adminId: {
    type: DataTypes.UUID
  },

  userLoginId: {
    type: DataTypes.UUID
  }

});

export default StudentModel;