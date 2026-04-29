const { Op } = require('sequelize');
const sequelize = require('../dist/db/connection').default;
const UserModel = require('../dist/Models/UserLoginModel').default;
const Announcement = require('../dist/Models/Announcement').default;
const StudentModel = require('../dist/Models/studentModel').default;

async function run() {
  await sequelize.authenticate();
  
  // mock req.decoded
  const loginID = '987654';
  const student = await StudentModel.findOne({ where: { aadhaarNumber: loginID }, raw: true });
  
  const req = {
    decoded: {
      adminId: student.adminId
    },
    query: {
      page: 1, limit: 5
    }
  };
  
  // Execute logic from announcements.ts /paginated
  const adminUsers = await UserModel.findAll({
    where: { role: 'admin' },
    attributes: ['id'],
    raw: true
  });
  const permittedAdminIds = adminUsers.map((u) => u.id);
  
  if (req.decoded.adminId && !permittedAdminIds.includes(req.decoded.adminId)) {
    permittedAdminIds.push(req.decoded.adminId);
  }
  
  console.log("permittedAdminIds", permittedAdminIds);
  
  const { count, rows } = await Announcement.findAndCountAll({
    where: {
      isActive: true,
      adminId: { [Op.in]: permittedAdminIds }
    },
    order: [['priority', 'DESC'], ['startDate', 'DESC']],
    limit: 5,
    offset: 0
  });

  console.log(`Found ${count} total, ${rows.length} rows`);
  rows.forEach(r => console.log(r.dataValues.title, "-", r.dataValues.adminId));
  process.exit(0);
}
run().catch(console.error);
