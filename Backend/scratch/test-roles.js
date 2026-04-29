const { Op } = require('sequelize');
const sequelize = require('../dist/db/connection').default;
const UserModel = require('../dist/Models/UserLoginModel').default;

async function run() {
  await sequelize.authenticate();
  const admins = await UserModel.findAll({ raw: true });
  console.log('Admins:', admins.map(u => ({id: u.id, role: u.role})));
  process.exit(0);
}
run();
