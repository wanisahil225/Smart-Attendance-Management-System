import  sequelize  from "../db/connection";
import { DataTypes,UUIDV4 } from "sequelize";
const StudentModel = sequelize.define("student", {
  id: {
    type: DataTypes.UUID,
    defaultValue: UUIDV4,
    primaryKey: true,
  },
  aadhaarNumber: {
    type: DataTypes.STRING(12),
    allowNull: false,
    unique: true,
  },
  studentName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  parentage: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  class: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING(10),
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    // unique: true,
    // validate: {
    //   isEmail: true,
    // },
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  isoTemplate: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  profileImage: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  adminId: {
    type:DataTypes.UUID,
     references: {
      model: 'userLogins',  // must match the tableName in UserLogin
      key: 'id'
  }}
});
export default StudentModel;
