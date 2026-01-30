import sequelize from "../db/connection";
import { DataTypes, UUIDV4 } from "sequelize";

const studentLoginModel = sequelize.define("studentlogin", {
  id: {
    type: DataTypes.UUID,
    defaultValue: UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  password: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  loginID: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  adminId: {
    type:DataTypes.UUID,
     references: {
      model: 'userLogins',  // must match the tableName in UserLogin
      key: 'id'
  }
}
});

export default studentLoginModel;
