import { Sequelize } from "sequelize";
 const sequelize = new Sequelize("Attendance", "sa", "password123", {
  host: "localhost",
  dialect: "mssql",
});
export default sequelize;
