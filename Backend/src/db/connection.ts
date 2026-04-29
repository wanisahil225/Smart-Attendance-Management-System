import { Sequelize } from "sequelize";

const sequelize = new Sequelize("Attendance", "root", "password123", {
  host: "localhost",
  dialect: "mysql",
});

export default sequelize;