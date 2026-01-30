import sequelize from "../db/connection";
import { DataTypes, UUIDV4} from 'sequelize'
 
 const UserModel = sequelize.define(
  "userLogins",
  {
    id: {
      type: DataTypes.UUID, // ✅ Correct data type
      defaultValue: DataTypes.UUIDV4, // ✅ Generates UUID v4
      primaryKey: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    role : {
      type: DataTypes.STRING,
      defaultValue:'admin'
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    fullName: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    isApproved: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
     // ✅ New fields
    isDeactivated: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    deactivatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    subject: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    timestamps: true,
    tableName: "userLogins",
  }
);

export default UserModel;
