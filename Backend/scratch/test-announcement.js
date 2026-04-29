const { Op } = require('sequelize');
const sequelize = require('../dist/db/connection').default;
const UserModel = require('../dist/Models/UserLoginModel').default;
const StudentModel = require('../dist/Models/studentModel').default;
const Announcement = require('../dist/Models/Announcement').default;

async function run() {
  await sequelize.authenticate();
  
  // Find student by ID
  const loginID = '987654';
  const studentInfo = await StudentModel.findOne({ where: { aadhaarNumber: loginID }, raw: true });
  if (!studentInfo) {
    console.log('Student not found for loginID:', loginID);
    return process.exit(0);
  }
  
  console.log('Student Admin ID:', studentInfo.adminId);
  
  const adminUsers = await UserModel.findAll({
    where: { role: 'admin' },
    attributes: ['id'],
    raw: true
  });
  
  const permittedAdminIds = adminUsers.map((u) => u.id);
  console.log('Super Admins:', permittedAdminIds);
  
  if (studentInfo.adminId && !permittedAdminIds.includes(studentInfo.adminId)) {
    permittedAdminIds.push(studentInfo.adminId);
  }
  
  console.log('Permitted Admin IDs:', permittedAdminIds);
  
  const rows = await Announcement.findAll({
    where: {
      isActive: true,
      adminId: { [Op.in]: permittedAdminIds }
    },
    raw: true
  });
  
  console.log('Announcements found:', rows.length);
  console.log(rows);
  
  process.exit(0);
}
run().catch(console.error);
