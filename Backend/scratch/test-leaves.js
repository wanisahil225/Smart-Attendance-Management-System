const { Op } = require('sequelize');
const sequelize = require('../dist/db/connection').default;
const StudentModel = require('../dist/Models/studentModel').default;
const LeaveApplicationModel = require('../dist/Models/LeaveApplication').default;

async function run() {
  await sequelize.authenticate();
  
  const studentWhere = { adminId: 'e5681799-c3f0-4d86-b86a-43705db1f025' }; // The sub-admin ID
  
  const studentInclude = {
    model: StudentModel,
    as: 'student',
    attributes: ['id', 'studentName', 'parentage', 'class', 'email'],
    where: studentWhere
  };

  const leaves = await LeaveApplicationModel.findAll({
    where: { status: 'Pending' },
    include: studentInclude,
    order: [['createdAt', 'DESC']],
    // add logging to see generated sql
    logging: console.log
  });
  
  console.log(`Found ${leaves.length} leaves.`);
  leaves.forEach(l => {
    console.log(`Leave ${l.id} - Student: ${l.student ? l.student.studentName : 'null'}`);
  });
  process.exit(0);
}
run().catch(console.error);
