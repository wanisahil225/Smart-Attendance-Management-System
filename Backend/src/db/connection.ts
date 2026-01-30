import { Sequelize } from "sequelize";
 const sequelize = new Sequelize("Attendance", "sa", "Server@12345", {
  host: "localhost",
  dialect: "mssql",
});
export default sequelize;
